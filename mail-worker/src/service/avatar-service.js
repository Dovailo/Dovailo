const MAX_ICON_BYTES = 512 * 1024;
const MIN_ICON_BYTES = 200;
const HIT_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const MISS_TTL_SECONDS = 60 * 60 * 24; // 24 hours

const MULTI_PART_TLDS = new Set([
	'co.uk', 'org.uk', 'ac.uk', 'gov.uk',
	'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn',
	'com.hk', 'com.tw', 'org.tw', 'edu.tw',
	'co.jp', 'ne.jp', 'or.jp', 'go.jp',
	'co.kr', 'or.kr',
	'com.au', 'net.au', 'org.au',
	'com.sg', 'com.my', 'com.br', 'com.mx', 'co.in', 'co.nz', 'co.za'
]);

const PERSONAL_OR_RESERVED_DOMAINS = new Set([
	'gmail.com', 'googlemail.com',
	'qq.com', 'vip.qq.com', 'foxmail.com',
	'163.com', '126.com', 'yeah.net', '188.com',
	'sina.com', 'sina.cn', 'sohu.com', '139.com', '189.cn', 'wo.cn', 'aliyun.com',
	'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
	'icloud.com', 'me.com', 'mac.com',
	'yahoo.com', 'ymail.com', 'rocketmail.com',
	'proton.me', 'protonmail.com', 'pm.me',
	'gmx.com', 'gmx.net', 'web.de',
	'yandex.ru', 'yandex.com', 'mail.ru', 'bk.ru', 'inbox.ru', 'list.ru',
	'aol.com', 'zoho.com', 'fastmail.com', 'hey.com', 'tuta.io', 'tutanota.com',
	'example.com', 'example.org', 'example.net'
]);

const BLOCKED_TLDS = new Set(['local', 'internal', 'lan', 'home', 'arpa', 'test', 'invalid', 'localhost']);
const DOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

function toRegistrableDomain(rawDomain) {
	const cleaned = String(rawDomain || '').trim().toLowerCase().replace(/\.$/, '');
	if (!cleaned || cleaned.length > 120 || !DOMAIN_REGEX.test(cleaned)) {
		return null;
	}

	const parts = cleaned.split('.');
	const tld = parts[parts.length - 1];
	if (BLOCKED_TLDS.has(tld) || /^\d+$/.test(tld)) {
		return null;
	}

	let root = cleaned;
	if (parts.length > 2) {
		const lastTwo = parts.slice(-2).join('.');
		if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
			root = parts.slice(-3).join('.');
		} else {
			root = lastTwo;
		}
	}

	if (PERSONAL_OR_RESERVED_DOMAINS.has(cleaned) || PERSONAL_OR_RESERVED_DOMAINS.has(root)) {
		return null;
	}

	return root;
}

function getPngDimensions(bytes) {
	if (
		bytes.byteLength < 24 ||
		bytes[0] !== 0x89 ||
		bytes[1] !== 0x50 ||
		bytes[2] !== 0x4e ||
		bytes[3] !== 0x47
	) {
		return null;
	}
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	return {
		width: view.getUint32(16, false),
		height: view.getUint32(20, false)
	};
}

function isAllowedImageContentType(rawType) {
	const ct = String(rawType || '').split(';')[0].trim().toLowerCase();
	if (!ct.startsWith('image/')) return false;
	if (ct === 'image/svg+xml') return false;
	return true;
}

async function fetchCandidate(url, { rejectTinyPng = false } = {}) {
	try {
		const resp = await fetch(url, {
			method: 'GET',
			redirect: 'follow',
			headers: {
				'User-Agent': 'Dovailo-Avatar-Proxy/1.0',
				Accept: 'image/avif,image/webp,image/png,image/x-icon,image/*;q=0.8'
			},
			signal: AbortSignal.timeout(3500)
		});

		if (!resp.ok) return null;

		const contentType = resp.headers.get('content-type') || '';
		if (!isAllowedImageContentType(contentType)) return null;

		const declaredLen = Number(resp.headers.get('content-length') || 0);
		if (declaredLen > MAX_ICON_BYTES) return null;

		const buf = await resp.arrayBuffer();
		if (buf.byteLength < MIN_ICON_BYTES || buf.byteLength > MAX_ICON_BYTES) {
			return null;
		}

		const bytes = new Uint8Array(buf);
		if (rejectTinyPng) {
			const dim = getPngDimensions(bytes);
			// Google's /s2/favicons returns a generic 16x16 globe when no brand icon exists
			if (dim && dim.width <= 16 && dim.height <= 16) {
				return null;
			}
		}

		return {
			bytes,
			contentType: contentType.split(';')[0].trim().toLowerCase()
		};
	} catch {
		return null;
	}
}

function buildMissResponse() {
	return new Response(null, {
		status: 404,
		headers: {
			'Cache-Control': `public, max-age=${MISS_TTL_SECONDS}`,
			'Cross-Origin-Resource-Policy': 'cross-origin'
		}
	});
}

const avatarService = {
	async fetchBrandIcon(c) {
		const rawDomain = c.req.query('domain') || '';
		const domain = toRegistrableDomain(rawDomain);
		if (!domain) {
			return buildMissResponse();
		}

		const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
		const cacheUrl = new URL(c.req.url);
		cacheUrl.search = `?domain=${encodeURIComponent(domain)}`;
		const cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });

		if (edgeCache) {
			const cached = await edgeCache.match(cacheKey);
			if (cached) {
				return cached;
			}
		}

		const candidates = [
			{
				url: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
				rejectTinyPng: true
			},
			{
				url: `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`,
				rejectTinyPng: false
			},
			{
				url: `https://${domain}/apple-touch-icon.png`,
				rejectTinyPng: false
			}
		];

		let hit = null;
		for (const candidate of candidates) {
			hit = await fetchCandidate(candidate.url, { rejectTinyPng: candidate.rejectTinyPng });
			if (hit) break;
		}

		const response = hit
			? new Response(hit.bytes, {
				status: 200,
				headers: {
					'Content-Type': hit.contentType,
					'Cache-Control': `public, max-age=${HIT_TTL_SECONDS}, stale-while-revalidate=86400`,
					'X-Content-Type-Options': 'nosniff',
					'Cross-Origin-Resource-Policy': 'cross-origin'
				}
			})
			: buildMissResponse();

		if (edgeCache) {
			const putPromise = edgeCache.put(cacheKey, response.clone()).catch(() => {});
			if (c.executionCtx?.waitUntil) {
				c.executionCtx.waitUntil(putPromise);
			}
		}

		return response;
	}
};

export default avatarService;
