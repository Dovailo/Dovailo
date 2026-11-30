export function isPasskeySupported() {
    return typeof window !== 'undefined'
        && typeof window.PublicKeyCredential !== 'undefined'
        && Boolean(navigator.credentials?.create)
        && Boolean(navigator.credentials?.get);
}

export function base64UrlToBuffer(base64url) {
    let base64 = String(base64url).replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    if (pad) base64 += '='.repeat(4 - pad);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}

export function bufferToBase64Url(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function getDefaultPasskeyName() {
    const ua = navigator.userAgent || '';
    let os = 'Device';
    if (/iPhone/i.test(ua)) os = 'iPhone';
    else if (/iPad/i.test(ua)) os = 'iPad';
    else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let browser = 'Browser';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';

    return `${os} · ${browser}`;
}

export async function createPasskeyCredential(publicKeyOptions) {
    const publicKey = {
        ...publicKeyOptions,
        challenge: base64UrlToBuffer(publicKeyOptions.challenge),
        user: {
            ...publicKeyOptions.user,
            id: base64UrlToBuffer(publicKeyOptions.user.id),
        },
        excludeCredentials: (publicKeyOptions.excludeCredentials || []).map((cred) => ({
            ...cred,
            id: base64UrlToBuffer(cred.id),
        })),
    };

    const cred = await navigator.credentials.create({ publicKey });
    if (!cred || !cred.response) {
        throw new Error('Passkey creation cancelled');
    }

    const response = cred.response;
    if (typeof response.getAuthenticatorData !== 'function' || typeof response.getPublicKey !== 'function') {
        throw new Error('Browser does not support WebAuthn Level 2 public key extraction');
    }

    const authData = response.getAuthenticatorData();
    const pubKey = response.getPublicKey();
    if (!authData || !pubKey) {
        throw new Error('Authenticator did not return a public key');
    }

    return {
        id: cred.id,
        rawId: bufferToBase64Url(cred.rawId),
        type: cred.type,
        response: {
            clientDataJSON: bufferToBase64Url(response.clientDataJSON),
            authenticatorData: bufferToBase64Url(authData),
            publicKey: bufferToBase64Url(pubKey),
            publicKeyAlgorithm: response.getPublicKeyAlgorithm(),
            transports: typeof response.getTransports === 'function' ? response.getTransports() : [],
        },
    };
}

export async function getPasskeyAssertion(publicKeyOptions) {
    const publicKey = {
        ...publicKeyOptions,
        challenge: base64UrlToBuffer(publicKeyOptions.challenge),
        allowCredentials: (publicKeyOptions.allowCredentials || []).map((cred) => ({
            ...cred,
            id: base64UrlToBuffer(cred.id),
        })),
    };

    const cred = await navigator.credentials.get({ publicKey });
    if (!cred || !cred.response) {
        throw new Error('Passkey authentication cancelled');
    }

    const response = cred.response;
    return {
        id: cred.id,
        rawId: bufferToBase64Url(cred.rawId),
        type: cred.type,
        response: {
            clientDataJSON: bufferToBase64Url(response.clientDataJSON),
            authenticatorData: bufferToBase64Url(response.authenticatorData),
            signature: bufferToBase64Url(response.signature),
            userHandle: response.userHandle ? bufferToBase64Url(response.userHandle) : null,
        },
    };
}
