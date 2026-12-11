// src/data/templates.js — single source of truth for the template catalog

export const templates = [
    {
        id: 'classic',
        name: 'Classic Professional',
        description: 'Timeless serif headings and clean rules for corporate and campus roles.',
        category: 'Professional',
        color: '#1f2937',
        layout: 'single',
        tags: ['ATS-friendly', 'One column'],
    },
    {
        id: 'jakes',
        name: "Jake's Resume",
        description: 'The dense, recruiter-favourite one-pager used across tech hiring.',
        category: 'Professional',
        color: '#111111',
        layout: 'centered',
        tags: ['ATS-friendly', 'One column'],
    },
    {
        id: 'modern',
        name: 'Modern Minimalist',
        description: 'Soft tinted sidebar for contact and skills, focused main column.',
        category: 'Modern',
        color: '#2563eb',
        layout: 'sidebar',
        tags: ['Two column'],
    },
    {
        id: 'simple',
        name: 'Simple & Clean',
        description: 'Section labels in a margin column with generous whitespace.',
        category: 'Modern',
        color: '#0f766e',
        layout: 'single',
        tags: ['ATS-friendly', 'One column'],
    },
    {
        id: 'elegant',
        name: 'Elegant Serif',
        description: 'Refined display type and delicate ornaments for a polished impression.',
        category: 'Professional',
        color: '#9a6b2f',
        layout: 'centered',
        tags: ['One column', 'New'],
        isNew: true,
    },
    {
        id: 'executive',
        name: 'Executive Elite',
        description: 'Confident full-width banner with a core-competencies grid for senior roles.',
        category: 'Executive',
        color: '#1e3a5f',
        layout: 'banner',
        tags: ['One column'],
    },
    {
        id: 'bold',
        name: 'Bold Statement',
        description: 'Oversized name, colour-block header and a compact two-column body.',
        category: 'Creative',
        color: '#e11d48',
        layout: 'banner',
        tags: ['Two column', 'New'],
        isNew: true,
    },
    {
        id: 'creative',
        name: 'Creative Column',
        description: 'Signature accent stripe with a main column and a side rail.',
        category: 'Creative',
        color: '#c2410c',
        layout: 'accent',
        tags: ['Two column'],
    },
    {
        id: 'designer',
        name: 'Design Portfolio',
        description: 'Solid colour sidebar, monogram and a timeline to show your craft.',
        category: 'Creative',
        color: '#6d28d9',
        layout: 'sidebar',
        tags: ['Two column'],
    },
    {
        id: 'timeline',
        name: 'Career Timeline',
        description: 'Dates on a vertical timeline so your progression reads at a glance.',
        category: 'Modern',
        color: '#0e7490',
        layout: 'single',
        tags: ['One column', 'New'],
        isNew: true,
    },
    {
        id: 'tech',
        name: 'Tech Stack',
        description: 'Monospace accents and code-style section markers for engineers.',
        category: 'Tech',
        color: '#047857',
        layout: 'dark',
        tags: ['Two column'],
    },
    {
        id: 'overleaf',
        name: 'Academic LaTeX',
        description: 'Research-style CV with LaTeX typography; education leads.',
        category: 'Academic',
        color: '#111111',
        layout: 'split',
        tags: ['ATS-friendly', 'One column'],
    },
];

export const categories = ['All', ...new Set(templates.map((t) => t.category))];

export const getTemplate = (id) => templates.find((t) => t.id === id) || templates[0];

/** Accent colours offered in the gallery and editor. Every one keeps body text readable on white. */
export const accentPalette = [
    { name: 'Ink', value: '#111111' },
    { name: 'Slate', value: '#334155' },
    { name: 'Navy', value: '#1e3a5f' },
    { name: 'Blue', value: '#2563eb' },
    { name: 'Teal', value: '#0f766e' },
    { name: 'Emerald', value: '#047857' },
    { name: 'Violet', value: '#6d28d9' },
    { name: 'Rose', value: '#e11d48' },
    { name: 'Burnt orange', value: '#c2410c' },
    { name: 'Bronze', value: '#9a6b2f' },
];

export const densityOptions = [
    { value: 'compact', label: 'Compact' },
    { value: 'normal', label: 'Normal' },
    { value: 'relaxed', label: 'Relaxed' },
];

const HEX_RE = /^#[0-9a-f]{6}$/i;

/** Resolves the theme a template renders with: the resume's own choices, else the template defaults. */
export const resolveTheme = (templateId, resumeData = {}) => ({
    accent: HEX_RE.test(resumeData.accentColor || '') ? resumeData.accentColor : getTemplate(templateId).color,
    density: densityOptions.some((d) => d.value === resumeData.density) ? resumeData.density : 'normal',
});

/** Realistic content for template previews in the gallery. */
export const sampleResume = {
    name: 'Alex Morgan',
    headline: 'Senior Software Engineer',
    email: 'alex.morgan@email.com',
    phone: '+1 (555) 014-2290',
    location: 'Seattle, WA',
    linkedin: 'linkedin.com/in/alexmorgan',
    github: 'github.com/alexmorgan',
    summary: 'Product-minded engineer with 7 years building fast, reliable web platforms. Led teams that shipped payments and search features used by millions, with a focus on performance and mentoring.',
    experience: [
        'Northwind Labs | Senior Software Engineer | Mar 2021 – Present',
        '• Led a 6-person team rebuilding checkout, lifting conversion by 18%',
        '• Cut p95 API latency from 900ms to 240ms with caching and query tuning',
        '• Mentored 4 engineers; introduced design reviews adopted org-wide',
        'Bluepeak Software | Software Engineer | Jun 2018 – Feb 2021',
        '• Built real-time search over 40M records using Elasticsearch',
        '• Automated releases with CI/CD, reducing deploy time by 70%',
    ].join('\n'),
    education: 'University of Washington | B.S. Computer Science | GPA 3.8 | 2014 – 2018',
    projects: [
        { title: 'OpenMetrics Dashboard', description: 'Open-source observability dashboard with 2.1k GitHub stars.', technologies: 'React, Go, PostgreSQL', link: 'github.com/alexmorgan/openmetrics' },
        { title: 'Pathfinder CLI', description: 'Developer tool that maps service dependencies from traces.', technologies: 'Rust, gRPC', link: '' },
    ],
    skills: 'Languages: TypeScript, Go, Python, SQL\nFrameworks: React, Node.js, Next.js, Django\nCloud & Tools: AWS, Docker, Kubernetes, Terraform',
    achievements: '• Speaker, JSConf 2023 — "Fast by Default"\n• Hackathon winner, Northwind Labs 2022',
    certifications: 'AWS Certified Solutions Architect – Associate',
    languages: 'English (Native), Spanish (Professional)',
};
