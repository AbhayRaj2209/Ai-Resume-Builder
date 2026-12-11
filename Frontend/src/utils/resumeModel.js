// src/utils/resumeModel.js — turns the free-text resume form into structured data every template shares

const BULLET_RE = /^[•▪◦·‣*–-]\s*/;
const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const DATE_RE = new RegExp(`(?:\\b(?:19|20)\\d{2}\\b|\\bpresent\\b|\\bcurrent\\b|\\bnow\\b|\\b${MONTH}\\s+\\d{2,4})`, 'i');
const POINT = `(?:(?:${MONTH}\\s+)?(?:19|20)\\d{2}|present|current|now)`;
const TRAILING_DATE_RE = new RegExp(`^(.*?)[\\s,(–—-]+(${POINT}(?:\\s*(?:[–—-]|to)\\s*${POINT})?)\\)?$`, 'i');

export const splitLines = (text) =>
    String(text || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

const isBullet = (line) => BULLET_RE.test(line);
const stripBullet = (line) => line.replace(BULLET_RE, '').trim();

const headerFromParts = (parts) => {
    const cleaned = parts.map((p) => p.trim()).filter(Boolean);
    let dateIndex = -1;
    for (let i = cleaned.length - 1; i > 0; i -= 1) {
        if (DATE_RE.test(cleaned[i])) {
            dateIndex = i;
            break;
        }
    }
    const date = dateIndex > -1 ? cleaned[dateIndex] : '';
    const rest = cleaned.filter((_, i) => i !== dateIndex);
    return {
        title: rest[0] || '',
        subtitle: rest[1] || '',
        meta: rest.slice(2),
        date,
        bullets: [],
    };
};

const headerFromPlainLine = (line) => {
    const match = line.match(TRAILING_DATE_RE);
    if (match && match[1].trim()) {
        return { title: match[1].trim().replace(/[,–—-]$/, '').trim(), subtitle: '', meta: [], date: match[2].trim(), bullets: [] };
    }
    return { title: line, subtitle: '', meta: [], date: '', bullets: [] };
};

/**
 * Parses experience/education text. A line containing “|” (or a plain line) starts an entry;
 * bullet lines (•, -, *) attach to the current entry. Long sentence-like lines are treated as
 * descriptions of the current entry rather than new entries.
 */
export const parseEntries = (text) => {
    const entries = [];
    let current = null;

    splitLines(text).forEach((line) => {
        if (isBullet(line)) {
            const bullet = stripBullet(line);
            if (!bullet) return;
            if (!current) {
                current = { title: '', subtitle: '', meta: [], date: '', bullets: [] };
                entries.push(current);
            }
            current.bullets.push(bullet);
            return;
        }

        if (line.includes('|')) {
            current = headerFromParts(line.split('|'));
            entries.push(current);
            return;
        }

        const looksLikeSentence = line.length > 70 || /[.!]$/.test(line);
        if (current && looksLikeSentence) {
            current.bullets.push(line);
            return;
        }

        current = headerFromPlainLine(line);
        entries.push(current);
    });

    return entries;
};

const splitItems = (text) =>
    String(text || '')
        .split(/\s*(?:,|;|\||•)\s*/)
        .map((item) => item.trim())
        .filter(Boolean);

/** “Languages: Python, Go” lines become labelled groups; unlabelled lines become plain groups. */
export const parseSkillGroups = (text) =>
    splitLines(text)
        .map((line) => {
            const clean = stripBullet(line);
            const match = clean.match(/^([^:]{1,40}):\s*(.+)$/);
            return match
                ? { label: match[1].trim(), items: splitItems(match[2]) }
                : { label: '', items: splitItems(clean) };
        })
        .filter((group) => group.items.length > 0);

export const parseList = (text) => splitLines(text).map(stripBullet).filter(Boolean);

export const parseInlineList = (text) => splitItems(String(text || '').replace(/\r?\n/g, ','));

const withProtocol = (url) => (/^[a-z]+:\/\//i.test(url) ? url : `https://${url}`);
export const prettyUrl = (url) => String(url || '').replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');

export const buildContacts = (data = {}) =>
    [
        data.email && { type: 'email', label: data.email, href: `mailto:${data.email}` },
        data.phone && { type: 'phone', label: data.phone, href: `tel:${String(data.phone).replace(/[^\d+]/g, '')}` },
        data.location && { type: 'location', label: data.location },
        data.linkedin && { type: 'linkedin', label: prettyUrl(data.linkedin), href: withProtocol(data.linkedin) },
        data.github && { type: 'github', label: prettyUrl(data.github), href: withProtocol(data.github) },
    ].filter(Boolean);

export const normalizeProjects = (projects) =>
    (Array.isArray(projects) ? projects : [])
        .filter((p) => p && (p.title || p.description || p.technologies))
        .map((p, index) => {
            const lines = splitLines(p.description);
            const hasBullets = lines.length > 1 || lines.some(isBullet);
            const link = p.link || p.github || '';
            return {
                title: p.title?.trim() || `Project ${index + 1}`,
                description: hasBullets ? '' : lines[0] || '',
                bullets: hasBullets ? lines.map(stripBullet).filter(Boolean) : [],
                technologies: parseInlineList(p.technologies),
                link: link ? withProtocol(link) : '',
                linkLabel: link ? prettyUrl(link) : '',
            };
        });

export const initials = (name) =>
    String(name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');

export const buildResumeModel = (data = {}) => {
    const skillGroups = parseSkillGroups(data.skills);
    return {
        name: data.name?.trim() || 'Your Name',
        initials: initials(data.name) || 'YN',
        headline: data.headline?.trim() || '',
        contacts: buildContacts(data),
        summary: data.summary?.trim() || '',
        experience: parseEntries(data.experience),
        education: parseEntries(data.education),
        projects: normalizeProjects(data.projects),
        skillGroups,
        skills: skillGroups.flatMap((g) => g.items),
        achievements: parseList(data.achievements),
        certifications: parseList(data.certifications),
        languages: parseInlineList(data.languages),
    };
};
