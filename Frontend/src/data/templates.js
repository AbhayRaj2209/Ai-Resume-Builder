// src/data/templates.js — single source of truth for the template catalog.
// To add a template: create components/templates/<Name>Template.{jsx,css}, add an entry here,
// and register the component in src/resume/registry.js.
//
// ats: single-column, no graphics in the text flow — the safest layouts for automated parsers.

export const templates = [
    {
        id: 'classic',
        name: 'Classic',
        description: 'Centred serif header and ruled headings. Timeless for corporate and campus roles.',
        category: 'Professional',
        accent: '#1f2937',
        columns: 1,
        ats: true,
    },
    {
        id: 'jakes',
        name: "Jake's Resume",
        description: 'The dense, recruiter-favourite LaTeX one-pager.',
        category: 'Professional',
        accent: '#111111',
        columns: 1,
        ats: true,
    },
    {
        id: 'simple',
        name: 'Simple',
        description: 'Plain and airy. The safest pick when applying through job portals.',
        category: 'Minimal',
        accent: '#2563eb',
        columns: 1,
        ats: true,
    },
    {
        id: 'corporate',
        name: 'Corporate',
        description: 'Bold colour rule and tinted section bars with a crisp sans-serif body.',
        category: 'Professional',
        accent: '#1e3a8a',
        columns: 1,
        ats: true,
    },
    {
        id: 'modern',
        name: 'Modern Sidebar',
        description: 'Tinted sidebar for contact and skills, experience front and centre.',
        category: 'Modern',
        accent: '#0f766e',
        columns: 2,
        ats: false,
    },
    {
        id: 'compact',
        name: 'Compact',
        description: 'Dense two-column layout that fits years of experience on one page.',
        category: 'Modern',
        accent: '#1e3a8a',
        columns: 2,
        ats: false,
    },
    {
        id: 'swiss',
        name: 'Swiss Grid',
        description: 'Section labels in a margin column on a strict typographic grid.',
        category: 'Minimal',
        accent: '#9f1239',
        columns: 1,
        ats: true,
    },
    {
        id: 'executive',
        name: 'Executive',
        description: 'Colour banner, serif type and a highlighted profile for senior roles.',
        category: 'Executive',
        accent: '#1e3a8a',
        columns: 1,
        ats: true,
    },
    {
        id: 'overleaf',
        name: 'Academic CV',
        description: 'LaTeX-style CV with dates in the margin and education first.',
        category: 'Academic',
        accent: '#1e3a8a',
        columns: 1,
        ats: true,
    },
    {
        id: 'tech',
        name: 'Tech Stack',
        description: 'Monospace accents and a skills grid up top for engineers.',
        category: 'Tech',
        accent: '#047857',
        columns: 1,
        ats: true,
    },
    {
        id: 'creative',
        name: 'Creative',
        description: 'Full-bleed colour header with a two-column body.',
        category: 'Creative',
        accent: '#6b21a8',
        columns: 2,
        ats: false,
    },
    {
        id: 'designer',
        name: 'Timeline',
        description: 'Oversized name and an experience timeline to show your journey.',
        category: 'Creative',
        accent: '#b45309',
        columns: 2,
        ats: false,
    },
].map((template) => ({ ...template, color: template.accent }));

export const ATS_FILTER = 'ATS-friendly';

export const categories = ['All', ATS_FILTER, ...new Set(templates.map((t) => t.category))];

export const filterTemplates = (category) => {
    if (category === 'All') return templates;
    if (category === ATS_FILTER) return templates.filter((t) => t.ats);
    return templates.filter((t) => t.category === category);
};

export const getTemplate = (id) => templates.find((t) => t.id === id) || templates[0];
