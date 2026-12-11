// src/resume/theme.js — accent colour palette and the CSS variables templates style with.
// Tints are mixed here so templates only use plain hex colours, which every renderer supports.

export const ACCENT_SWATCHES = [
    { name: 'Ink', value: '#1f2937' },
    { name: 'Navy', value: '#1e3a8a' },
    { name: 'Blue', value: '#2563eb' },
    { name: 'Teal', value: '#0f766e' },
    { name: 'Emerald', value: '#047857' },
    { name: 'Burgundy', value: '#9f1239' },
    { name: 'Plum', value: '#6b21a8' },
    { name: 'Copper', value: '#b45309' },
];

const HEX = /^#?([0-9a-f]{6})$/i;

export const isHexColor = (value) => HEX.test(String(value || ''));

const toRgb = (hex) => {
    const value = parseInt(String(hex).replace('#', ''), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const toHex = (rgb) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

// amount 0 -> pure accent, 1 -> pure white
const mixWithWhite = (hex, amount) => toHex(toRgb(hex).map((channel) => channel + (255 - channel) * amount));

const luminance = (hex) => {
    const [r, g, b] = toRgb(hex).map((channel) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const themeVars = (accent) => {
    const color = isHexColor(accent) ? `#${accent.replace('#', '')}` : '#1f2937';
    return {
        '--rs-accent': color,
        '--rs-accent-soft': mixWithWhite(color, 0.93),
        '--rs-accent-muted': mixWithWhite(color, 0.75),
        '--rs-on-accent': luminance(color) > 0.45 ? '#111111' : '#ffffff',
    };
};
