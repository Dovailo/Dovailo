import { eq, inArray } from 'drizzle-orm';
import dayjs from 'dayjs';
import orm from '../entity/orm';
import userTotp from '../entity/user-totp';
import userService from './user-service';
import settingService from './setting-service';
import KvConst from '../const/kv-const';
import BizError from '../error/biz-error';
import totpUtils from '../utils/totp-utils';
import { t } from '../i18n/i18n';

const SETUP_TTL = 600; // 10 minutes

function isMissingTable(e) {
	return [e?.message, e?.cause?.message].some(msg => msg?.includes('no such table'));
}

const totpService = {

	async createTables(c) {
		await c.env.db.prepare(`
			CREATE TABLE IF NOT EXISTS user_totp (
				user_id INTEGER PRIMARY KEY,
				secret TEXT NOT NULL,
				enabled INTEGER NOT NULL DEFAULT 0,
				last_used_step INTEGER NOT NULL DEFAULT 0,
				create_time DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
				enable_time DATETIME
			)
		`).run();
	},

	async withTable(c, action) {
		try {
			return await action();
		} catch (e) {
			if (!isMissingTable(e)) {
				throw e;
			}
			await this.createTables(c);
			return await action();
		}
	},

	async getRow(c, userId) {
		try {
			return await orm(c).select().from(userTotp).where(eq(userTotp.userId, userId)).get();
		} catch (e) {
			if (isMissingTable(e)) {
				return null;
			}
			throw e;
		}
	},

	async isEnabled(c, userId) {
		const row = await this.getRow(c, userId);
		return Boolean(row && row.enabled === 1 && row.secret);
	},

	async getStatus(c, userId) {
		const row = await this.getRow(c, userId);
		return {
			enabled: Boolean(row && row.enabled === 1),
			enableTime: row?.enabled === 1 ? (row.enableTime || row.createTime || null) : null
		};
	},

	async setup(c, userId) {
		await this.createTables(c);
		const existing = await this.getRow(c, userId);
		if (existing && existing.enabled === 1) {
			throw new BizError(t('totpAlreadyEnabled'));
		}

		const userRow = await userService.selectById(c, userId);
		if (!userRow) {
			throw new BizError(t('authExpired'), 401);
		}

		const setting = await settingService.query(c);
		const issuer = String(setting?.title || 'Dovailo').trim() || 'Dovailo';
		const secret = totpUtils.generateSecret(20);
		const otpauthUrl = totpUtils.buildOtpAuthUrl({
			issuer,
			accountName: userRow.email,
			secret
		});

		await c.env.kv.put(
			KvConst.TOTP_SETUP + userId,
			JSON.stringify({ secret, email: userRow.email }),
			{ expirationTtl: SETUP_TTL }
		);

		return {
			secret,
			otpauthUrl,
			issuer,
			accountName: userRow.email
		};
	},

	async enable(c, params, userId) {
		const code = String(params?.code ?? '').trim();
		const kvKey = KvConst.TOTP_SETUP + userId;
		const pending = await c.env.kv.get(kvKey, { type: 'json' });
		if (!pending?.secret) {
			throw new BizError(t('totpSetupExpired'));
		}

		const { valid, matchedStep } = await totpUtils.verifyTotp(pending.secret, code);
		if (!valid) {
			throw new BizError(t('totpCodeInvalid'));
		}

		const enableTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
		await this.withTable(c, async () => {
			await orm(c).insert(userTotp).values({
				userId,
				secret: pending.secret,
				enabled: 1,
				lastUsedStep: matchedStep,
				enableTime
			}).onConflictDoUpdate({
				target: userTotp.userId,
				set: {
					secret: pending.secret,
					enabled: 1,
					lastUsedStep: matchedStep,
					enableTime
				}
			}).run();
		});

		await c.env.kv.delete(kvKey);
		return { enabled: true, enableTime };
	},

	async disable(c, params, userId) {
		const code = String(params?.code ?? '').trim();
		const row = await this.getRow(c, userId);
		if (!row || row.enabled !== 1) {
			throw new BizError(t('totpNotEnabled'));
		}

		const { valid } = await totpUtils.verifyTotp(row.secret, code, {
			lastUsedStep: row.lastUsedStep || 0
		});
		if (!valid) {
			throw new BizError(t('totpCodeInvalid'));
		}

		await orm(c).delete(userTotp).where(eq(userTotp.userId, userId)).run();
		return { enabled: false };
	},

	async verifyForUser(c, userId, code) {
		const row = await this.getRow(c, userId);
		if (!row || row.enabled !== 1 || !row.secret) {
			return false;
		}
		const { valid, matchedStep } = await totpUtils.verifyTotp(row.secret, code, {
			lastUsedStep: row.lastUsedStep || 0
		});
		if (!valid) {
			return false;
		}
		await orm(c)
			.update(userTotp)
			.set({ lastUsedStep: matchedStep })
			.where(eq(userTotp.userId, userId))
			.run();
		return true;
	},

	async removeByUserIds(c, userIds) {
		if (!userIds?.length) return;
		try {
			await orm(c).delete(userTotp).where(inArray(userTotp.userId, userIds)).run();
		} catch (e) {
			if (!isMissingTable(e)) {
				console.warn(`清理 2FA 失败：${e.message}`);
			}
		}
	}
};

export default totpService;
