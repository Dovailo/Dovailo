import http from '@/axios/index.js';

export function login(email, password) {
    return http.post('/login', {email: email, password: password})
}

export function login2faVerify(ticket, code) {
    return http.post('/login/2fa/verify', { ticket, code })
}

export function login2faPasskey(payload, config = {}) {
    return http.post('/login/2fa/passkey', payload, config)
}

export function login2faPasskeyOptions(ticket) {
    return http.post('/login/2fa/passkeyOptions', { ticket })
}

export function logout() {
    return http.delete('/logout')
}

export function register(form) {
    return http.post('/register', form)
}
