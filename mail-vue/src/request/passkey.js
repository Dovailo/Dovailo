import http from '@/axios/index.js';

export function passkeyList() {
    return http.get('/passkey/list');
}

export function passkeyRegisterOptions() {
    return http.post('/passkey/register/options');
}

export function passkeyRegisterVerify(payload) {
    return http.post('/passkey/register/verify', payload);
}

export function passkeyDelete(passkeyId) {
    return http.delete('/passkey/delete', { params: { passkeyId } });
}

export function passkeyLoginOptions(email) {
    return http.post('/passkey/login/options', email ? { email } : {});
}

export function passkeyLoginVerify(payload) {
    return http.post('/passkey/login/verify', payload);
}
