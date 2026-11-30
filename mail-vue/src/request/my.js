import http from '@/axios/index.js';

export function loginUserInfo() {
    return http.get('/my/loginUserInfo')
}

export function resetPassword(password) {
    return http.put('/my/resetPassword', {password})
}

export function userDelete() {
    return http.delete('/my/delete')
}

export function setAvatar(avatar) {
    return http.put('/my/setAvatar', {avatar})
}

export function deleteAvatar() {
    return http.delete('/my/deleteAvatar')
}

export function mcpTokenList() {
    return http.get('/my/mcpTokens')
}

export function mcpTokenCreate(name) {
    return http.post('/my/mcpTokens', {name})
}

export function mcpTokenDelete(tokenId) {
    return http.delete('/my/mcpTokens', {params: {tokenId}})
}

