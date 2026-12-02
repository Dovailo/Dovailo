export const DEFAULT_ACCENT_COLOR = 'blue';

export const ACCENT_PRESETS = [
    {
        id: 'blue',
        labelKey: 'accentBlue',
        light: '#2563EB',
        dark: '#3B82F6',
        darkText: '#60A5FA',
        gradStart: '#38BDF8',
        gradEnd: '#6366F1'
    },
    {
        id: 'indigo',
        labelKey: 'accentIndigo',
        light: '#4F46E5',
        dark: '#6366F1',
        darkText: '#818CF8',
        gradStart: '#818CF8',
        gradEnd: '#7C3AED'
    },
    {
        id: 'purple',
        labelKey: 'accentPurple',
        light: '#7C3AED',
        dark: '#9333EA',
        darkText: '#C084FC',
        gradStart: '#C084FC',
        gradEnd: '#6366F1'
    },
    {
        id: 'rose',
        labelKey: 'accentRose',
        light: '#E11D48',
        dark: '#F43F5E',
        darkText: '#FB7185',
        gradStart: '#FB7185',
        gradEnd: '#F97316'
    },
    {
        id: 'orange',
        labelKey: 'accentOrange',
        light: '#EA580C',
        dark: '#F97316',
        darkText: '#FB923C',
        gradStart: '#FDBA74',
        gradEnd: '#E11D48'
    },
    {
        id: 'amber',
        labelKey: 'accentAmber',
        light: '#D97706',
        dark: '#F59E0B',
        darkText: '#FBBF24',
        gradStart: '#FCD34D',
        gradEnd: '#EA580C'
    },
    {
        id: 'emerald',
        labelKey: 'accentEmerald',
        light: '#059669',
        dark: '#10B981',
        darkText: '#34D399',
        gradStart: '#6EE7B7',
        gradEnd: '#0D9488'
    },
    {
        id: 'teal',
        labelKey: 'accentTeal',
        light: '#0D9488',
        dark: '#14B8A6',
        darkText: '#2DD4BF',
        gradStart: '#5EEAD4',
        gradEnd: '#2563EB'
    }
];

function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
    ];
}

function rgbToHex(r, g, b) {
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

function mixHex(hexA, hexB, weightB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    if (!a || !b) return hexA;
    const wA = 1 - weightB;
    return rgbToHex(
        a[0] * wA + b[0] * weightB,
        a[1] * wA + b[1] * weightB,
        a[2] * wA + b[2] * weightB
    );
}

function getRelativeLuminance(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return 0;
    const [r, g, b] = rgb.map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastOnPrimary(hex) {
    return getRelativeLuminance(hex) > 0.42 ? '#0E0F0C' : '#FFFFFF';
}

export function isCustomHexAccent(value) {
    return /^#[0-9a-fA-F]{6}$/.test(String(value || '').trim());
}

export function resolveAccentConfig(value) {
    const key = String(value || DEFAULT_ACCENT_COLOR).trim();
    const preset = ACCENT_PRESETS.find(item => item.id === key);
    if (preset) return preset;

    if (isCustomHexAccent(key)) {
        const hex = key.toUpperCase();
        return {
            id: hex,
            labelKey: 'accentCustom',
            light: hex,
            dark: mixHex(hex, '#FFFFFF', 0.14),
            darkText: mixHex(hex, '#FFFFFF', 0.34),
            gradStart: mixHex(hex, '#FFFFFF', 0.32),
            gradEnd: mixHex(hex, '#000000', 0.18)
        };
    }

    return ACCENT_PRESETS[0];
}

export function applyAccentColor(value, isDark = false) {
    if (typeof document === 'undefined') return;
    const cfg = resolveAccentConfig(value);
    const primary = isDark ? cfg.dark : cfg.light;
    const rgb = hexToRgb(primary) || [37, 99, 235];
    const root = document.documentElement.style;
    const onPrimary = getContrastOnPrimary(primary);

    root.setProperty('--el-color-primary', primary);
    root.setProperty('--accent-rgb', `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`);
    root.setProperty('--accent-active-text', isDark ? cfg.darkText : cfg.light);
    root.setProperty('--accent-on-primary', onPrimary);
    root.setProperty('--login-switch-color', isDark ? cfg.darkText : cfg.light);
    root.setProperty('--dovailo-grad', `linear-gradient(135deg, ${cfg.gradStart} 0%, ${cfg.light} 55%, ${cfg.gradEnd} 100%)`);
    root.setProperty('--dovailo-badge-grad', `linear-gradient(135deg, ${cfg.gradStart}, ${cfg.light})`);

    if (isDark) {
        const darkBase = '#141414';
        root.setProperty('--el-color-primary-dark-2', cfg.darkText);
        root.setProperty('--el-color-primary-light-3', mixHex(primary, darkBase, 0.30));
        root.setProperty('--el-color-primary-light-5', mixHex(primary, darkBase, 0.50));
        root.setProperty('--el-color-primary-light-7', mixHex(primary, darkBase, 0.68));
        root.setProperty('--el-color-primary-light-8', mixHex(primary, darkBase, 0.78));
        root.setProperty('--el-color-primary-light-9', `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.14)`);
        root.setProperty('--choose-account-background', '#262628');
        root.setProperty('--accent-pale', `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.16)`);
        root.setProperty('--accent-pale-hover', `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.24)`);
        root.setProperty('--accent-deep', cfg.darkText);
        root.setProperty('--accent-hover', mixHex(primary, '#FFFFFF', 0.12));
        root.setProperty('--wise-canvas', mixHex('#111112', primary, 0.022));
        root.setProperty('--wise-canvas-soft', mixHex('#1B1B1D', primary, 0.03));
        root.setProperty('--wise-canvas-muted', mixHex('#242527', primary, 0.038));
        root.setProperty('--wise-canvas-hover', mixHex('#2E2F32', primary, 0.048));
        root.setProperty('--wise-surface-elevated', mixHex('#1C1D1F', primary, 0.03));
        root.setProperty('--wise-ink', mixHex('#F3F4F5', primary, 0.018));
        root.setProperty('--wise-body', mixHex('#C2C4C6', primary, 0.02));
        root.setProperty('--wise-mute', mixHex('#8A8C8F', primary, 0.02));
    } else {
        const lightBase = '#FFFFFF';
        root.setProperty('--el-color-primary-dark-2', mixHex(primary, '#000000', 0.18));
        root.setProperty('--el-color-primary-light-3', mixHex(primary, lightBase, 0.30));
        root.setProperty('--el-color-primary-light-5', mixHex(primary, lightBase, 0.50));
        root.setProperty('--el-color-primary-light-7', mixHex(primary, lightBase, 0.70));
        root.setProperty('--el-color-primary-light-8', mixHex(primary, lightBase, 0.82));
        root.setProperty('--el-color-primary-light-9', mixHex(primary, lightBase, 0.92));
        root.setProperty('--choose-account-background', mixHex(primary, lightBase, 0.92));
        root.setProperty('--accent-pale', mixHex(primary, lightBase, 0.88));
        root.setProperty('--accent-pale-hover', mixHex(primary, lightBase, 0.80));
        root.setProperty('--accent-deep', mixHex(primary, '#0E0F0C', 0.36));
        root.setProperty('--accent-hover', mixHex(primary, '#0E0F0C', 0.10));
        root.setProperty('--wise-canvas', '#FFFFFF');
        root.setProperty('--wise-canvas-soft', mixHex('#F3F3F3', primary, 0.025));
        root.setProperty('--wise-canvas-muted', mixHex('#EAEAEA', primary, 0.035));
        root.setProperty('--wise-canvas-hover', mixHex('#E1E1E1', primary, 0.045));
        root.setProperty('--wise-surface-elevated', '#FFFFFF');
        root.setProperty('--wise-ink', mixHex('#0E0F0F', primary, 0.025));
        root.setProperty('--wise-body', mixHex('#454647', primary, 0.02));
        root.setProperty('--wise-mute', mixHex('#6E7072', primary, 0.02));
    }
    if (document.documentElement.getAttribute('data-ui-theme') === 'wise') {
        const wiseCanvas = root.getPropertyValue('--wise-canvas').trim();
        if (wiseCanvas) document.getElementById('theme-color-meta')?.setAttribute('content', wiseCanvas);
    }
}