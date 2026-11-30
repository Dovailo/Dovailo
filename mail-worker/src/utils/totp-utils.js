const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Encode(bytes) {
	let bits = 0;
	let value = 0;
	let output = '';
	for (let i = 0; i < bytes.length; i++) {
		value = (value << 8) | bytes[i];
		bits += 8;
		while (bits >= 5) {
			output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
			bits -= 5;
		}
	}
	if (bits > 0) {
		output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
	}
	return output;
}

function base32Decode(str) {
	const clean = String(str || '').toUpperCase().replace(/[\s=-]/g, '');
	let bits = 0;
	let value = 0;
	const bytes = [];
	for (let i = 0; i < clean.length; i++) {
		const idx = BASE32_ALPHABET.indexOf(clean[i]);
		if (idx === -1) {
			throw new Error('Invalid Base32 character');
		}
		value = (value << 5) | idx;
		bits += 5;
		if (bits >= 8) {
			bytes.push((value >>> (bits - 8)) & 0xff);
			bits -= 8;
		}
	}
	return new Uint8Array(bytes);
}

function generateSecret(byteLength = 20) {
	const bytes = new Uint8Array(byteLength);
	crypto.getRandomValues(bytes);
	return base32Encode(bytes);
}

function buildOtpAuthUrl({ issuer, accountName, secret, digits = 6, period = 30 }) {
	const cleanIssuer = String(issuer || 'Dovailo').trim() || 'Dovailo';
	const cleanAccount = String(accountName || '').trim();
	const label = `${encodeURIComponent(cleanIssuer)}:${encodeURIComponent(cleanAccount)}`;
	const params = new URLSearchParams({
		secret,
		issuer: cleanIssuer,
		algorithm: 'SHA1',
		digits: String(digits),
		period: String(period)
	});
	return `otpauth://totp/${label}?${params.toString()}`;
}

async function generateHotp(secretBytes, counter, digits = 6) {
	const counterBuf = new ArrayBuffer(8);
	const view = new DataView(counterBuf);
	const high = Math.floor(counter / 0x100000000);
	const low = counter >>> 0;
	view.setUint32(0, high, false);
	view.setUint32(4, low, false);

	const key = await crypto.subtle.importKey(
		'raw',
		secretBytes,
		{ name: 'HMAC', hash: 'SHA-1' },
		false,
		['sign']
	);
	const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, counterBuf));
	const offset = hmac[hmac.length - 1] & 0x0f;
	const binary =
		((hmac[offset] & 0x7f) << 24) |
		((hmac[offset + 1] & 0xff) << 16) |
		((hmac[offset + 2] & 0xff) << 8) |
		(hmac[offset + 3] & 0xff);
	const mod = 10 ** digits;
	return String(binary % mod).padStart(digits, '0');
}

function constantTimeEqual(a, b) {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	}
	return diff === 0;
}

async function generateTotp(secret, timestampMs = Date.now(), period = 30, digits = 6) {
	const secretBytes = base32Decode(secret);
	const step = Math.floor(timestampMs / 1000 / period);
	return await generateHotp(secretBytes, step, digits);
}

async function verifyTotp(secret, code, { window = 1, period = 30, digits = 6, lastUsedStep = 0, timestampMs = Date.now() } = {}) {
	const normalized = String(code ?? '').replace(/\s+/g, '');
	if (!/^\d{6}$/.test(normalized)) {
		return { valid: false, matchedStep: 0 };
	}
	const secretBytes = base32Decode(secret);
	const currentStep = Math.floor(timestampMs / 1000 / period);

	for (let offset = -window; offset <= window; offset++) {
		const step = currentStep + offset;
		if (step <= 0 || step <= lastUsedStep) {
			continue;
		}
		const expected = await generateHotp(secretBytes, step, digits);
		if (constantTimeEqual(expected, normalized)) {
			return { valid: true, matchedStep: step };
		}
	}
	return { valid: false, matchedStep: 0 };
}

const totpUtils = {
	base32Encode,
	base32Decode,
	generateSecret,
	buildOtpAuthUrl,
	generateTotp,
	verifyTotp
};

export default totpUtils;
