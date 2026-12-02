export const DEFAULT_UI_THEME = 'classic';

export const UI_THEMES = [
    {
        id: 'classic',
        labelKey: 'uiStyleClassic',
        descKey: 'uiStyleClassicDesc'
    },
    {
        id: 'wise',
        labelKey: 'uiStyleWise',
        descKey: 'uiStyleWiseDesc'
    }
];

export function resolveUiTheme(value) {
    return value === 'wise' ? 'wise' : 'classic';
}

export function getUserUiThemeKey(user) {
    if (!user) return '';
    if (user.userId != null && user.userId !== '') return String(user.userId);
    if (user.email) return String(user.email).toLowerCase();
    return '';
}

export function getThemeMetaColor(isDark, uiTheme = DEFAULT_UI_THEME) {
    const resolved = resolveUiTheme(uiTheme);
    if (resolved === 'wise') {
        const custom = typeof document !== 'undefined' ? document.documentElement.style.getPropertyValue('--wise-canvas').trim() : ''; return custom || (isDark ? '#111216' : '#FAFBFD');
    }
    return isDark ? '#141414' : '#FFFFFF';
}

export function applyUiTheme(value, isDark = false) {
    if (typeof document === 'undefined') return;
    const resolved = resolveUiTheme(value);
    const root = document.documentElement;
    root.setAttribute('data-ui-theme', resolved);
    document.getElementById('theme-color-meta')?.setAttribute(
        'content',
        getThemeMetaColor(Boolean(isDark), resolved)
    );
}

export function syncAccountUiTheme(uiStore, user) {
    const userKey = getUserUiThemeKey(user);
    if (!userKey) {
        uiStore.uiTheme = 'classic';
        applyUiTheme('classic', uiStore.dark);
        return 'classic';
    }
    const map = uiStore.uiThemeByUser || {};
    const resolved = resolveUiTheme(user?.uiTheme || map[userKey] || DEFAULT_UI_THEME);
    uiStore.uiTheme = resolved;
    uiStore.uiThemeByUser = { ...map, [userKey]: resolved };
    applyUiTheme(resolved, uiStore.dark);
    return resolved;
}
