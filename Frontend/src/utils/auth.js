// src/utils/auth.js

// VITE_API_URL is baked in at build time. If it's missing in a production build the
// app would silently call http://localhost:5000 from users' browsers — so say so loudly.
const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/^["']|["']$/g, '');

if (import.meta.env.PROD && !rawApiUrl) {
    console.error(
        '[config] VITE_API_URL is not set for this build, so API calls go to http://localhost:5000. ' +
        'Set VITE_API_URL to your deployed backend URL in your hosting settings and redeploy.'
    );
}

const withProtocol = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export const API_BASE_URL = (rawApiUrl ? withProtocol(rawApiUrl) : 'http://localhost:5000').replace(/\/+$/, '');

export const getToken = () => localStorage.getItem('token');

export const authHeaders = (extra = {}) => ({
    Authorization: `Bearer ${getToken()}`,
    ...extra,
});

export const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
};

// Where to go after logging in. Kept in sessionStorage so it survives the OAuth round trip.
const RETURN_KEY = 'returnAfterLogin';

const isSafePath = (path) => typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');

export const takeReturnPath = (fallback) => {
    let path = null;
    try {
        path = sessionStorage.getItem(RETURN_KEY);
        sessionStorage.removeItem(RETURN_KEY);
    } catch { /* storage unavailable */ }
    return isSafePath(path) && !path.startsWith('/login') ? path : fallback;
};

// Call when the API answers 401: the token is missing, expired or revoked.
export const handleSessionExpired = () => {
    try {
        sessionStorage.setItem(RETURN_KEY, window.location.pathname + window.location.search);
    } catch { /* storage unavailable */ }
    localStorage.removeItem('token');
    window.location.href = '/login?expired=1';
};

// Unsaved editor changes, kept locally so a session expiry doesn't lose them.
const draftKey = (resumeId) => `resumeDraft:${resumeId || 'new'}`;

export const saveDraft = (resumeId, draft) => {
    try {
        localStorage.setItem(draftKey(resumeId), JSON.stringify({ ...draft, savedAt: Date.now() }));
    } catch { /* storage full or unavailable */ }
};

const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

// Kept until clearDraft() so a draft survives until it has actually been saved.
export const readDraft = (resumeId) => {
    try {
        const draft = JSON.parse(localStorage.getItem(draftKey(resumeId)) || 'null');
        return draft && Date.now() - draft.savedAt < DRAFT_MAX_AGE_MS ? draft : null;
    } catch {
        return null;
    }
};

export const clearDraft = (resumeId) => {
    try {
        localStorage.removeItem(draftKey(resumeId));
    } catch { /* storage unavailable */ }
};
