import http from '@/axios/index.js';

export function pushPublicKey() {
    return http.get('/push/publicKey')
}

export function pushSubscribe(subscription, config = {}) {
    return http.post('/push/subscribe', subscription, config)
}

export function pushUnsubscribe(endpoint, config = {}) {
    return http.post('/push/unsubscribe', {endpoint}, config)
}

export function pushGetPreference(endpoint, config = {}) {
    return http.post('/push/getPreference', {endpoint}, config)
}

export function pushSetPreference(endpoint, showEmail, config = {}) {
    return http.post('/push/preference', {endpoint, showEmail}, config)
}
