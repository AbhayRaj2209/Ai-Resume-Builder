// src/components/templates/theme.js — accent colour CSS variables for resume templates

/* ---------- colour helpers (html2canvas can't parse color-mix(), so tints are computed here) ---------- */

const hexToRgb = (hex) => {
    const clean = String(hex || '').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num) || full.length !== 6) return [17, 17, 17];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const mix = (hex, target, amount) => {
    const [r, g, b] = hexToRgb(hex);
    const [tr, tg, tb] = target;
    const ch = (a, t) => Math.round(a + (t - a) * amount);
    return `rgb(${ch(r, tr)}, ${ch(g, tg)}, ${ch(b, tb)})`;
};

export const accentVars = (accent) => ({
    '--rt-accent': accent,
    '--rt-accent-soft': mix(accent, [255, 255, 255], 0.92),
    '--rt-accent-tint': mix(accent, [255, 255, 255], 0.8),
    '--rt-accent-line': mix(accent, [255, 255, 255], 0.6),
    '--rt-accent-dark': mix(accent, [0, 0, 0], 0.35),
});
