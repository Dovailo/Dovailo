import BizError from '../error/biz-error';
import userService from './user-service';
import emailUtils from '../utils/email-utils';
import { isDel, settingConst, userConst } from '../const/entity-const';
import JwtUtils from '../utils/jwt-utils';
import { v4 as uuidv4 } from 'uuid';
import KvConst from '../const/kv-const';
import constant from '../const/constant';
import userContext from '../security/user-context';
import verifyUtils from '../utils/verify-utils';
import accountService from './account-service';
import settingService from './setting-service';
import saltHashUtils from '../utils/crypto-utils';
import cryptoUtils from '../utils/crypto-utils';
import turnstileService from './turnstile-service';
import roleService from './role-service';
import regKeyService from './reg-key-service';
import dayjs from 'dayjs';
import { toUtc } from '../utils/date-uitil';
import { t } from '../i18n/i18n.js';
import verifyRecordService from './verify-record-service';
import pushService from './push-service';
import totpService from './totp-service';
import passkeyService from './passkey-service';

const TWO_FA_TICKET_TTL = 300;
const TWO_FA_MAX_ATTEMPTS = 5;

const loginService = {

	async register(c, params, oauth = false) {

		const { email, password, token, code } = params;

		let { regKey, register, registerVerify, regVerifyCount, minEmailPrefix, emailPrefixFilter } = await settingService.query(c)

		if (oauth) {
			registerVerify = settingConst.registerVerify.CLOSE;
			register = settingConst.register.OPEN;
		}

		if (register === settingConst.register.CLOSE) {
			throw new BizError(t('regDisabled'));
		}

		if (!verifyUtils.isEmail(email)) {
			throw new BizError(t('notEmail'));
		}

		if (emailUtils.getName(email).length < minEmailPrefix) {
			throw new BizError(t('minEmailPrefix', { msg: minEmailPrefix } ));
		}

		if (emailPrefixFilter.some(content => emailUtils.getName(email).includes(content)))  {
			throw new BizError(t('banEmailPrefix'));
		}

		if (emailUtils.getName(email).length > 64) {
			throw new BizError(t('emailLengthLimit'));
		}

		if (password.length > 30) {
			throw new BizError(t('pwdLengthLimit'));
		}

		if (password.length < 6) {
			throw new BizError(t('pwdMinLength'));
		}

		if (!c.env.domain.includes(emailUtils.getDomain(email))) {
			throw new BizError(t('notEmailDomain'));
		}

		let type = null;
		let regKeyId = 0

		if (regKey === settingConst.regKey.OPEN) {
			const result = await this.handleOpenRegKey(c, regKey, code)
			type = result?.type
			regKeyId = result?.regKeyId
		}

		if (regKey === settingConst.regKey.OPTIONAL) {
			const result = await this.handleOpenOptional(c, regKey, code)
			type = result?.type
			regKeyId = result?.regKeyId
		}

		const accountRow = await accountService.selectByEmailIncludeDel(c, email);

		if (accountRow && accountRow.isDel === isDel.DELETE) {
			throw new BizError(t('isDelUser'));
		}

		if (accountRow) {
			throw new BizError(t('isRegAccount'));
		}

		let defType = null

		if (!type) {
			const roleRow = await roleService.selectDefaultRole(c);
			defType = roleRow.roleId
		}


		const roleRow = await roleService.selectById(c, type || defType);

		if(!roleService.hasAvailDomainPerm(roleRow.availDomain, email)) {

			if (type) {
				throw new BizError(t('noDomainPermRegKey'),403)
			}

			if (defType) {
				throw new BizError(t('noDomainPermReg'),403)
			}

		}

		let regVerifyOpen = false

		if (registerVerify === settingConst.registerVerify.OPEN) {
			regVerifyOpen = true
			await turnstileService.verify(c,token)
		}

		if (registerVerify === settingConst.registerVerify.COUNT) {
			regVerifyOpen = await verifyRecordService.isOpenRegVerify(c, regVerifyCount);
			if (regVerifyOpen) {
				await turnstileService.verify(c,token)
			}
		}

		const { salt, hash } = await saltHashUtils.hashPassword(password);

		let consumedCode = null
		const usingRegKey = regKey !== settingConst.regKey.CLOSE && type

		if (usingRegKey && !await regKeyService.consumeCount(c, code)) {
			if (regKey === settingConst.regKey.OPEN) {
				throw new BizError(t('noRegKeyCount'))
			}
			type = null
			regKeyId = 0
			defType = await this.useDefaultRole(c, email)
		}

		if (usingRegKey && type) {
			consumedCode = code
		}

		let userId

		try {
			userId = await userService.insert(c, { email, regKeyId, password: hash, salt, type: type || defType });
			await accountService.insert(c, { userId: userId, email, name: emailUtils.getName(email) });
		} catch (error) {
			if (consumedCode) {
				await regKeyService.restoreCount(c, consumedCode)
			}
			throw error
		}

		await userService.updateUserInfo(c, userId, true);

		if (registerVerify === settingConst.registerVerify.COUNT && !regVerifyOpen) {
			const row = await verifyRecordService.increaseRegCount(c);
			return {regVerifyOpen: row.count >= regVerifyCount}
		}

		return {regVerifyOpen}

	},

	async registerVerify() {

	},

	async handleOpenRegKey(c, regKey, code) {

		if (!code) {
			throw new BizError(t('emptyRegKey'));
		}

		const regKeyRow = await regKeyService.selectByCode(c, code);

		if (!regKeyRow) {
			throw new BizError(t('notExistRegKey'));
		}

		if (regKeyRow.count <= 0) {
			throw new BizError(t('noRegKeyCount'));
		}

		if (!toUtc(regKeyRow.expireTime).isAfter(toUtc())) {
			throw new BizError(t('regKeyExpire'));
		}

		return { type: regKeyRow.roleId, regKeyId: regKeyRow.regKeyId };
	},

	async useDefaultRole(c, email) {
		const defaultRole = await roleService.selectDefaultRole(c)
		if (!roleService.hasAvailDomainPerm(defaultRole.availDomain, email)) {
			throw new BizError(t('noDomainPermReg'), 403)
		}
		return defaultRole.roleId
	},

	async handleOpenOptional(c, regKey, code) {

		if (!code) {
			return null
		}

		const regKeyRow = await regKeyService.selectByCode(c, code);

		if (!regKeyRow) {
			return null
		}

		if (regKeyRow.count <= 0 || !toUtc(regKeyRow.expireTime).isAfter(toUtc())) {
			return null
		}

		return { type: regKeyRow.roleId, regKeyId: regKeyRow.regKeyId };
	},

	async issueSessionToken(c, userRow) {
		const uuid = uuidv4();
		const jwt = await JwtUtils.generateToken(c, { userId: userRow.userId, token: uuid, gen: constant.AUTH_GEN });

		let authInfo = await c.env.kv.get(KvConst.AUTH_INFO + userRow.userId, { type: 'json' });

		if (authInfo && (authInfo.user.email === userRow.email)) {
			if (authInfo.tokens.length > 10) {
				authInfo.tokens.shift();
			}
			authInfo.tokens.push(uuid);
		} else {
			authInfo = {
				tokens: [],
				user: userRow,
				refreshTime: dayjs().toISOString()
			};
			authInfo.tokens.push(uuid);
		}

		await userService.updateUserInfo(c, userRow.userId);
		await c.env.kv.put(KvConst.AUTH_INFO + userRow.userId, JSON.stringify(authInfo), { expirationTtl: constant.TOKEN_EXPIRE });
		return jwt;
	},

	async verifyLoginUser(c, params, noVerifyPwd = false) {
		const { email, password } = params || {};

		if ((!email || !password) && !noVerifyPwd) {
			throw new BizError(t('emailAndPwdEmpty'));
		}

		const userRow = await userService.selectByEmailIncludeDel(c, email);

		if (!userRow) {
			throw new BizError(t('notExistUser'));
		}

		if (userRow.isDel === isDel.DELETE) {
			throw new BizError(t('isDelUser'));
		}

		if (userRow.status === userConst.status.BAN) {
			throw new BizError(t('isBanUser'));
		}

		if (!noVerifyPwd && !await cryptoUtils.verifyPassword(password, userRow.salt, userRow.password)) {
			throw new BizError(t('IncorrectPwd'));
		}

		return userRow;
	},

	async login(c, params, noVerifyPwd = false) {
		const userRow = await this.verifyLoginUser(c, params, noVerifyPwd);
		return await this.issueSessionToken(c, userRow);
	},

	async passwordLogin(c, params) {
		const userRow = await this.verifyLoginUser(c, params, false);

		const totpEnabled = await totpService.isEnabled(c, userRow.userId);
		if (!totpEnabled) {
			const token = await this.issueSessionToken(c, userRow);
			return { token };
		}

		const hasPasskey = await passkeyService.hasPasskey(c, userRow.userId);
		const ticket = uuidv4();
		await c.env.kv.put(
			KvConst.LOGIN_2FA_TICKET + ticket,
			JSON.stringify({
				userId: userRow.userId,
				email: userRow.email,
				hasPasskey,
				attempts: 0
			}),
			{ expirationTtl: TWO_FA_TICKET_TTL }
		);

		if (hasPasskey) {
			const passkeyOptions = await passkeyService.createLoginOptionsForUser(c, userRow.userId);
			return {
				requires2fa: true,
				method: 'passkey',
				hasPasskey: true,
				ticket,
				passkeyOptions
			};
		}

		return {
			requires2fa: true,
			method: 'totp',
			hasPasskey: false,
			ticket
		};
	},

	async get2faPasskeyOptions(c, params) {
		const { ticket } = params || {};
		if (!ticket) {
			throw new BizError(t('twoFaTicketExpired'));
		}
		const saved = await c.env.kv.get(KvConst.LOGIN_2FA_TICKET + ticket, { type: 'json' });
		if (!saved || !saved.hasPasskey) {
			throw new BizError(t('twoFaTicketExpired'));
		}
		return await passkeyService.createLoginOptionsForUser(c, saved.userId);
	},

	async verify2faPasskey(c, params) {
		const { ticket, challengeId, credential } = params || {};
		if (!ticket) {
			throw new BizError(t('twoFaTicketExpired'));
		}
		const kvKey = KvConst.LOGIN_2FA_TICKET + ticket;
		const saved = await c.env.kv.get(kvKey, { type: 'json' });
		if (!saved) {
			throw new BizError(t('twoFaTicketExpired'));
		}

		// 若通行密钥校验不通过，不删除 ticket，让前端无缝回退至 2FA 6位验证码
		await passkeyService.verifyAssertionForUser(c, { challengeId, credential }, saved.userId);

		await c.env.kv.delete(kvKey);
		const userRow = await userService.selectById(c, saved.userId);
		if (!userRow || userRow.status === userConst.status.BAN) {
			throw new BizError(t('isBanUser'));
		}
		const token = await this.issueSessionToken(c, userRow);
		return { token };
	},

	async verify2faTotp(c, params) {
		const { ticket, code } = params || {};
		if (!ticket) {
			throw new BizError(t('twoFaTicketExpired'));
		}
		const kvKey = KvConst.LOGIN_2FA_TICKET + ticket;
		const saved = await c.env.kv.get(kvKey, { type: 'json' });
		if (!saved) {
			throw new BizError(t('twoFaTicketExpired'));
		}

		const attempts = (saved.attempts || 0) + 1;
		if (attempts > TWO_FA_MAX_ATTEMPTS) {
			await c.env.kv.delete(kvKey);
			throw new BizError(t('twoFaTooManyAttempts'));
		}

		const ok = await totpService.verifyForUser(c, saved.userId, code);
		if (!ok) {
			saved.attempts = attempts;
			await c.env.kv.put(kvKey, JSON.stringify(saved), { expirationTtl: TWO_FA_TICKET_TTL });
			throw new BizError(t('totpCodeInvalid'));
		}

		await c.env.kv.delete(kvKey);
		const userRow = await userService.selectById(c, saved.userId);
		if (!userRow || userRow.status === userConst.status.BAN) {
			throw new BizError(t('isBanUser'));
		}
		const token = await this.issueSessionToken(c, userRow);
		return { token };
	},

	async logout(c, userId) {
		const token = await userContext.getToken(c);
		const authInfo = await c.env.kv.get(KvConst.AUTH_INFO + userId, { type: 'json' });
		const index = authInfo.tokens.findIndex(item => item === token);
		authInfo.tokens.splice(index, 1);
		await c.env.kv.put(KvConst.AUTH_INFO + userId, JSON.stringify(authInfo), { expirationTtl: constant.TOKEN_EXPIRE });
		await pushService.removeByToken(c, userId, token);
	}

};

export default loginService;
