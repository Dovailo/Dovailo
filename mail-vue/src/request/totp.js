import http from '@/axios/index.js';

export function totpStatus() {
    return http.get('/2fa/status');
}

export function totpSetup() {
    return http.post('/2fa/setup');
}

export function totpEnable(code) {
    return http.post('/2fa/enable', { code });
}

export function totpDisable(code) {
    return http.post('/2fa/disable', { code });
}
