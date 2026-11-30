import { and, desc, eq, inArray } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import orm from '../entity/orm';
import passkey from '../entity/passkey';
import userService from './user-service';
import loginService from './login-service';
import settingService from './setting-service';
import KvConst from '../const/kv-const';
import BizError from '../error/biz-error';

const CHALLENGE_TTL = 300; // 5 minutes
const SUPPORTED_ALGS = [-7, -257]; // ES256 (P-256), RS256 (RSA)

function bytesToBase64Url(bytes) {
	let binary = '';
	for (let i = 0; i < bytes.length; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input) {
	if (!input || typeof input !== 'string') {
		throw new BizError('Invalid base64url payload');
	}
	let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
	const pad = base64.length % 4;
	if (pad) base64 += '='.repeat(4 - pad);
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}
	return bytes;
}

function equalBytes(a, b) {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a[i] ^ b[i];
	}
	return diff === 0;
}

function concatBytes(a, b) {
	const out = new Uint8Array(a.length + b.length);
	out.set(a, 0);
	out.set(b, a.length);
	return out;
}

// Convert ASN.1 DER ECDSA signature (WebAuthn output) to raw IEEE P1363 (r || s, 64 bytes for P-256)
function derToP1363(derBytes, componentLen = 32) {
	if (derBytes.length < 8 || derBytes[0] !== 0x30) {
		throw new BizError('Invalid DER signature');
	}
	let offset = 2;
	if (derBytes[1] & 0x80) {
		const lenBytes = derBytes[1] & 0x7f;
		offset = 2 + lenBytes;
	}
	if (derBytes[offset] !== 0x02) throw new BizError('Invalid DER signature (r)');
	const rLen = derBytes[offset + 1];
	const rStart = offset + 2;
	const rRaw = derBytes.slice(rStart, rStart + rLen);

	const sTagOffset = rStart + rLen;
	if (derBytes[sTagOffset] !== 0x02) throw new BizError('Invalid DER signature (s)');
	const sLen = derBytes[sTagOffset + 1];
	const sStart = sTagOffset + 2;
	const sRaw = derBytes.slice(sStart, sStart + sLen);

	const normalize = (buf) => {
		let start = 0;
		while (start < buf.length - 1 && buf[start] === 0x00) start++;
		const trimmed = buf.slice(start);
		if (trimmed.length > componentLen) {
			throw new BizError('Invalid ECDSA signature component length');
		}
		const out = new Uint8Array(componentLen);
		out.set(trimmed, componentLen - trimmed.length);
		return out;
	};

	return concatBytes(normalize(rRaw), normalize(sRaw));
}

function resolveOriginAndRpId(c) {
	const originHeader = c.req.header('origin');
	const fallbackUrl = new URL(c.req.url);
	const origin = originHeader || fallbackUrl.origin;
	let parsed;
	try {
		parsed = new URL(origin);
	} catch {
		throw new BizError('Invalid request origin');
	}
	return {
		origin: parsed.origin,
		rpId: parsed.hostname
	};
}

function parseAuthenticatorData(authDataBytes) {
	if (authDataBytes.length < 37) {
		throw new BizError('Invalid authenticatorData length');
	}
	const rpIdHash = authDataBytes.slice(0, 32);
	const flags = authDataBytes[32];
	const view = new DataView(authDataBytes.buffer, authDataBytes.byteOffset, authDataBytes.byteLength);
	const counter = view.getUint32(33, false);
	return {
		rpIdHash,
		flags,
		userPresent: Boolean(flags & 0x01),
		userVerified: Boolean(flags & 0x04),
		attestedCredentialData: Boolean(flags & 0x40),
		counter
	};
}

async function verifyRpIdHash(rpId, rpIdHash) {
	const expected = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rpId)));
	if (!equalBytes(expected, rpIdHash)) {
		throw new BizError('RP ID hash mismatch');
	}
}

async function verifySignature(publicKeyB64Url, algorithm, authDataBytes, clientDataBytes, signatureBytes) {
	const spkiBytes = base64UrlToBytes(publicKeyB64Url);
	const clientDataHash = new Uint8Array(await crypto.subtle.digest('SHA-256', clientDataBytes));
	const signedData = concatBytes(authDataBytes, clientDataHash);

	if (algorithm === -7) {
		const cryptoKey = await crypto.subtle.importKey(
			'spki',
			spkiBytes,
			{ name: 'ECDSA', namedCurve: 'P-256' },
			false,
			['verify']
		);
		const p1363Sig = derToP1363(signatureBytes, 32);
		return await crypto.subtle.verify(
			{ name: 'ECDSA', hash: 'SHA-256' },
			cryptoKey,
			p1363Sig,
			signedData
		);
	}

	if (algorithm === -257) {
		const cryptoKey = await crypto.subtle.importKey(
			'spki',
			spkiBytes,
			{ name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
			false,
			['verify']
		);
		return await crypto.subtle.verify(
			{ name: 'RSASSA-PKCS1-v1_5' },
			cryptoKey,
			signatureBytes,
			signedData
		);
	}

	throw new BizError(`Unsupported passkey algorithm: ${algorithm}`);
}

const passkeyService = {
	async createTables(c) {
		await c.env.db.prepare(`
			CREATE TABLE IF NOT EXISTS passkey (
				passkey_id INTEGER PRIMARY KEY AUTOINCREMENT,
				user_id INTEGER NOT NULL,
				credential_id TEXT NOT NULL UNIQUE,
				public_key TEXT NOT NULL,
				algorithm INTEGER NOT NULL DEFAULT -7,
				counter INTEGER NOT NULL DEFAULT 0,
				transports TEXT NOT NULL DEFAULT '[]',
				name TEXT NOT NULL DEFAULT '',
				create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
				last_used_time DATETIME
			)
		`).run();
		await c.env.db.prepare(`
			CREATE INDEX IF NOT EXISTS idx_passkey_user_id ON passkey(user_id)
		`).run();
	},

	async list(c, userId) {
		await this.createTables(c);
		const rows = await orm(c)
			.select({
				passkeyId: passkey.passkeyId,
				name: passkey.name,
				createTime: passkey.createTime,
				lastUsedTime: passkey.lastUsedTime
			})
			.from(passkey)
			.where(eq(passkey.userId, userId))
			.orderBy(desc(passkey.passkeyId))
			.all();
		return rows;
	},

	async registerOptions(c, userId) {
		await this.createTables(c);
		const userRow = await userService.selectById(c, userId);
		if (!userRow) {
			throw new BizError('User not found', 401);
		}
		const settings = await settingService.query(c);
		const { origin, rpId } = resolveOriginAndRpId(c);

		const existing = await orm(c)
			.select({ credentialId: passkey.credentialId, transports: passkey.transports })
			.from(passkey)
			.where(eq(passkey.userId, userId))
			.all();

		const challengeBytes = crypto.getRandomValues(new Uint8Array(32));
		const challenge = bytesToBase64Url(challengeBytes);
		const challengeId = uuidv4();

		await c.env.kv.put(
			KvConst.PASSKEY_CHALLENGE + challengeId,
			JSON.stringify({
				type: 'register',
				userId,
				challenge,
				origin,
				rpId
			}),
			{ expirationTtl: CHALLENGE_TTL }
		);

		const userIdBytes = new TextEncoder().encode(String(userRow.userId));

		return {
			challengeId,
			publicKey: {
				challenge,
				rp: {
					name: settings.title || 'Dovailo',
					id: rpId
				},
				user: {
					id: bytesToBase64Url(userIdBytes),
					name: userRow.email,
					displayName: userRow.email
				},
				pubKeyCredParams: SUPPORTED_ALGS.map((alg) => ({ type: 'public-key', alg })),
				timeout: 60000,
				attestation: 'none',
				authenticatorSelection: {
					residentKey: 'preferred',
					requireResidentKey: false,
					userVerification: 'preferred'
				},
				excludeCredentials: existing.map((item) => {
					let transports = [];
					try {
						transports = JSON.parse(item.transports || '[]');
					} catch {
						transports = [];
					}
					return {
						type: 'public-key',
						id: item.credentialId,
						transports
					};
				})
			}
		};
	},

	async registerVerify(c, params, userId) {
		await this.createTables(c);
		const { challengeId, credential, name } = params || {};
		if (!challengeId || !credential?.id || !credential?.response) {
			throw new BizError('Invalid passkey registration payload');
		}

		const kvKey = KvConst.PASSKEY_CHALLENGE + challengeId;
		const saved = await c.env.kv.get(kvKey, { type: 'json' });
		await c.env.kv.delete(kvKey);

		if (!saved || saved.type !== 'register' || saved.userId !== userId) {
			throw new BizError('Passkey challenge expired or invalid');
		}

		const clientDataBytes = base64UrlToBytes(credential.response.clientDataJSON);
		let clientData;
		try {
			clientData = JSON.parse(new TextDecoder().decode(clientDataBytes));
		} catch {
			throw new BizError('Invalid clientDataJSON');
		}

		if (clientData.type !== 'webauthn.create') {
			throw new BizError('Unexpected WebAuthn ceremony type');
		}
		if (clientData.challenge !== saved.challenge) {
			throw new BizError('Passkey challenge mismatch');
		}
		if (clientData.origin !== saved.origin) {
			throw new BizError('Passkey origin mismatch');
		}

		const authDataBytes = base64UrlToBytes(credential.response.authenticatorData);
		const authData = parseAuthenticatorData(authDataBytes);
		await verifyRpIdHash(saved.rpId, authData.rpIdHash);
		if (!authData.userPresent) {
			throw new BizError('User presence check failed');
		}

		const algorithm = Number(credential.response.publicKeyAlgorithm);
		if (!SUPPORTED_ALGS.includes(algorithm)) {
			throw new BizError(`Unsupported passkey algorithm: ${algorithm}`);
		}
		const publicKey = credential.response.publicKey;
		if (!publicKey) {
			throw new BizError('Missing public key from authenticator');
		}

		// Validate SPKI public key by importing it once with WebCrypto
		const spkiBytes = base64UrlToBytes(publicKey);
		try {
			if (algorithm === -7) {
				await crypto.subtle.importKey('spki', spkiBytes, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
			} else {
				await crypto.subtle.importKey('spki', spkiBytes, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
			}
		} catch {
			throw new BizError('Invalid passkey public key');
		}

		const existing = await orm(c)
			.select({ passkeyId: passkey.passkeyId })
			.from(passkey)
			.where(eq(passkey.credentialId, credential.id))
			.get();
		if (existing) {
			throw new BizError('This passkey is already registered');
		}

		const transports = Array.isArray(credential.response.transports) ? credential.response.transports : [];
		const cleanName = String(name || 'Passkey').trim().slice(0, 60) || 'Passkey';

		const inserted = await orm(c)
			.insert(passkey)
			.values({
				userId,
				credentialId: credential.id,
				publicKey,
				algorithm,
				counter: authData.counter,
				transports: JSON.stringify(transports),
				name: cleanName
			})
			.returning({
				passkeyId: passkey.passkeyId,
				name: passkey.name,
				createTime: passkey.createTime,
				lastUsedTime: passkey.lastUsedTime
			})
			.get();

		return inserted;
	},

	async loginOptions(c, params) {
		await this.createTables(c);
		const { email } = params || {};
		const { origin, rpId } = resolveOriginAndRpId(c);

		let allowCredentials = [];
		if (email) {
			const userRow = await userService.selectByEmail(c, email);
			if (userRow) {
				const rows = await orm(c)
					.select({ credentialId: passkey.credentialId, transports: passkey.transports })
					.from(passkey)
					.where(eq(passkey.userId, userRow.userId))
					.all();
				allowCredentials = rows.map((item) => {
					let transports = [];
					try {
						transports = JSON.parse(item.transports || '[]');
					} catch {
						transports = [];
					}
					return {
						type: 'public-key',
						id: item.credentialId,
						transports
					};
				});
			}
		}

		const challengeBytes = crypto.getRandomValues(new Uint8Array(32));
		const challenge = bytesToBase64Url(challengeBytes);
		const challengeId = uuidv4();

		await c.env.kv.put(
			KvConst.PASSKEY_CHALLENGE + challengeId,
			JSON.stringify({
				type: 'login',
				challenge,
				origin,
				rpId
			}),
			{ expirationTtl: CHALLENGE_TTL }
		);

		return {
			challengeId,
			publicKey: {
				challenge,
				rpId,
				timeout: 60000,
				userVerification: 'preferred',
				allowCredentials
			}
		};
	},

	async hasPasskey(c, userId) {
		try {
			const row = await orm(c)
				.select({ passkeyId: passkey.passkeyId })
				.from(passkey)
				.where(eq(passkey.userId, userId))
				.limit(1)
				.get();
			return Boolean(row);
		} catch (e) {
			if ([e?.message, e?.cause?.message].some(msg => msg?.includes('no such table'))) {
				return false;
			}
			throw e;
		}
	},

	async createLoginOptionsForUser(c, userId) {
		await this.createTables(c);
		const { origin, rpId } = resolveOriginAndRpId(c);

		const rows = await orm(c)
			.select({ credentialId: passkey.credentialId, transports: passkey.transports })
			.from(passkey)
			.where(eq(passkey.userId, userId))
			.all();

		const allowCredentials = rows.map((item) => {
			let transports = [];
			try {
				transports = JSON.parse(item.transports || '[]');
			} catch {
				transports = [];
			}
			return {
				type: 'public-key',
				id: item.credentialId,
				transports
			};
		});

		const challengeBytes = crypto.getRandomValues(new Uint8Array(32));
		const challenge = bytesToBase64Url(challengeBytes);
		const challengeId = uuidv4();

		await c.env.kv.put(
			KvConst.PASSKEY_CHALLENGE + challengeId,
			JSON.stringify({
				type: 'login',
				expectedUserId: userId,
				challenge,
				origin,
				rpId
			}),
			{ expirationTtl: CHALLENGE_TTL }
		);

		return {
			challengeId,
			publicKey: {
				challenge,
				rpId,
				timeout: 60000,
				userVerification: 'preferred',
				allowCredentials
			}
		};
	},

	async verifyAssertion(c, params, expectedUserId = null) {
		await this.createTables(c);
		const { challengeId, credential } = params || {};
		if (!challengeId || !credential?.id || !credential?.response) {
			throw new BizError('Invalid passkey login payload');
		}

		const kvKey = KvConst.PASSKEY_CHALLENGE + challengeId;
		const saved = await c.env.kv.get(kvKey, { type: 'json' });
		await c.env.kv.delete(kvKey);

		if (!saved || saved.type !== 'login') {
			throw new BizError('Passkey challenge expired or invalid');
		}

		const stored = await orm(c)
			.select()
			.from(passkey)
			.where(eq(passkey.credentialId, credential.id))
			.get();
		if (!stored) {
			throw new BizError('Passkey not recognized');
		}

		const targetUserId = expectedUserId ?? saved.expectedUserId ?? null;
		if (targetUserId !== null && stored.userId !== targetUserId) {
			throw new BizError('Passkey does not belong to this account');
		}

		const clientDataBytes = base64UrlToBytes(credential.response.clientDataJSON);
		let clientData;
		try {
			clientData = JSON.parse(new TextDecoder().decode(clientDataBytes));
		} catch {
			throw new BizError('Invalid clientDataJSON');
		}

		if (clientData.type !== 'webauthn.get') {
			throw new BizError('Unexpected WebAuthn ceremony type');
		}
		if (clientData.challenge !== saved.challenge) {
			throw new BizError('Passkey challenge mismatch');
		}
		if (clientData.origin !== saved.origin) {
			throw new BizError('Passkey origin mismatch');
		}

		const authDataBytes = base64UrlToBytes(credential.response.authenticatorData);
		const authData = parseAuthenticatorData(authDataBytes);
		await verifyRpIdHash(saved.rpId, authData.rpIdHash);
		if (!authData.userPresent) {
			throw new BizError('User presence check failed');
		}

		if (stored.counter > 0 && authData.counter > 0 && authData.counter <= stored.counter) {
			throw new BizError('Passkey counter check failed');
		}

		const signatureBytes = base64UrlToBytes(credential.response.signature);
		const valid = await verifySignature(
			stored.publicKey,
			stored.algorithm,
			authDataBytes,
			clientDataBytes,
			signatureBytes
		);
		if (!valid) {
			throw new BizError('Passkey signature verification failed');
		}

		await orm(c)
			.update(passkey)
			.set({
				counter: authData.counter,
				lastUsedTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
			})
			.where(eq(passkey.passkeyId, stored.passkeyId))
			.run();

		return stored;
	},

	async loginVerify(c, params) {
		const stored = await this.verifyAssertion(c, params);
		const userRow = await userService.selectById(c, stored.userId);
		if (!userRow) {
			throw new BizError('User not found');
		}

		return await loginService.login(c, { email: userRow.email }, true);
	},

	async verifyAssertionForUser(c, params, expectedUserId) {
		await this.verifyAssertion(c, params, expectedUserId);
		return true;
	},

	async removeByUserIds(c, userIds) {
		if (!userIds?.length) return;
		try {
			await orm(c).delete(passkey).where(inArray(passkey.userId, userIds)).run();
		} catch (e) {
			if (![e?.message, e?.cause?.message].some(msg => msg?.includes('no such table'))) {
				console.warn(`清理通行密钥失败：${e.message}`);
			}
		}
	},

	async remove(c, passkeyId, userId) {
		await this.createTables(c);
		await orm(c)
			.delete(passkey)
			.where(and(eq(passkey.passkeyId, Number(passkeyId)), eq(passkey.userId, userId)))
			.run();
	}
};

export default passkeyService;
