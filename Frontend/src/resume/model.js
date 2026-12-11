// src/resume/model.js — turns the editor's free-text fields into structured data.
// Every template renders from normalizeResume() so parsing rules live in one place.

const BULLET = /^\s*[•●▪■◦○∙·‣⁃►▶➢➤✓✔*\-–—]\s*/;
const DATE_HINT = /\b(?:19|20)\d{2}\b|\b(?:present|current|now|ongoing)\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\b/i;

const lines = (value) => String(value || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const stripBullet = (line) => line.replace(BULLET, '').trim();

export const toList = (value) => lines(value).map(stripBullet).filter(Boolean);

const splitCommas = (value) => String(value || '')
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter(Boolean);

const newEntry = (parts = []) => {
    let dates = '';
    const rest = [...parts];
    if (rest.length > 1 && DATE_HINT.test(rest[rest.length - 1])) dates = rest.pop();
    const [org = '', role = '', ...meta] = rest;
    return { org, role, dates, meta: meta.filter(Boolean), bullets: [] };
};

// "Company | Role | Dates" header lines followed by "• achievement" lines.
// Education uses the same shape: "University | Degree | GPA | Years".
export const parseEntries = (value) => {
    const entries = [];
    let current = null;

    for (const line of lines(value)) {
        if (BULLET.test(line)) {
            if (!current) {
                current = newEntry();
                entries.push(current);
            }
            current.bullets.push(stripBullet(line));
        } else if (line.includes('|')) {
            current = newEntry(line.split('|').map((part) => part.trim()));
            entries.push(current);
        } else if (current && current.bullets.length === 0 && !current.role && line.split(/\s+/).length <= 8) {
            // "Google" on one line and "Software Engineer" on the next.
            current.role = line;
        } else if (current && line.split(/\s+/).length > 8) {
            // A sentence typed without a bullet glyph still belongs to the entry above.
            current.bullets.push(line);
        } else {
            current = newEntry([line]);
            entries.push(current);
        }
    }

    return entries.filter((entry) => entry.org || entry.role || entry.bullets.length);
};

// "Languages: Python, Java" lines become labelled groups; a bare list becomes one unlabelled group.
export const parseSkills = (value) => lines(value).map((line) => {
    const text = stripBullet(line);
    const match = text.match(/^([^:]{1,40}):\s*(.+)$/);
    return match
        ? { label: match[1].trim(), items: splitCommas(match[2]) }
        : { label: '', items: splitCommas(text) };
}).filter((group) => group.items.length);

const displayUrl = (url) => String(url || '')
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');

const absoluteUrl = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export const buildContacts = (data = {}) => [
    data.email && { kind: 'email', label: data.email, href: `mailto:${data.email}` },
    data.phone && { kind: 'phone', label: data.phone, href: `tel:${data.phone.replace(/[^\d+]/g, '')}` },
    data.location && { kind: 'location', label: data.location },
    data.linkedin && { kind: 'linkedin', label: displayUrl(data.linkedin), href: absoluteUrl(data.linkedin) },
    data.github && { kind: 'github', label: displayUrl(data.github), href: absoluteUrl(data.github) },
].filter(Boolean);

const parseProjects = (projects) => (Array.isArray(projects) ? projects : [])
    .map((project = {}) => {
        const link = project.link || project.github || '';
        const description = lines(project.description);
        return {
            title: String(project.title || '').trim(),
            technologies: splitCommas(project.technologies),
            link: link ? { label: displayUrl(link), href: absoluteUrl(link) } : null,
            // Several lines read as bullets; a single line reads as a sentence.
            bullets: description.length > 1 ? description.map(stripBullet) : [],
            description: description.length === 1 ? stripBullet(description[0]) : '',
        };
    })
    .filter((project) => project.title || project.description || project.bullets.length);

export const normalizeResume = (data = {}) => ({
    name: String(data.name || '').trim(),
    headline: String(data.headline || '').trim(),
    contacts: buildContacts(data),
    summary: String(data.summary || '').trim(),
    experience: parseEntries(data.experience),
    education: parseEntries(data.education),
    projects: parseProjects(data.projects),
    skills: parseSkills(data.skills),
    achievements: toList(data.achievements),
    certifications: toList(data.certifications),
    languages: splitCommas(data.languages),
});

export const initials = (name) => String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('') || 'CV';
