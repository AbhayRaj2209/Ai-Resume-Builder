// src/components/templates/sections.jsx — assembles every resume section so templates only choose placement
import React from 'react';
import { Section, Entries, Projects, SkillGroups, Tags } from './parts';

const DEFAULT_TITLES = {
    summary: 'Summary',
    experience: 'Experience',
    education: 'Education',
    projects: 'Projects',
    skills: 'Skills',
    achievements: 'Achievements',
    certifications: 'Certifications',
    languages: 'Languages',
};

/**
 * Returns every section as a ready element (or null when empty) so a template only decides
 * placement. `options.titles` renames sections; `options.skills` picks the skill variant;
 * `options.languages` renders languages as 'inline' text or 'tags'.
 */
export const buildSections = (model, options = {}) => {
    const titles = { ...DEFAULT_TITLES, ...options.titles };
    const make = (id, show, body) => (show ? <Section key={id} id={id} title={titles[id]}>{body}</Section> : null);

    return {
        summary: make('summary', model.summary, <p className="rt-text rt-summary">{model.summary}</p>),
        experience: make('experience', model.experience.length, <Entries items={model.experience} />),
        education: make('education', model.education.length, <Entries items={model.education} />),
        projects: make('projects', model.projects.length, <Projects items={model.projects} />),
        skills: make('skills', model.skillGroups.length, <SkillGroups groups={model.skillGroups} variant={options.skills} />),
        achievements: make('achievements', model.achievements.length, <ul className="rt-bullets">{model.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>),
        certifications: make('certifications', model.certifications.length, <ul className="rt-bullets">{model.certifications.map((c, i) => <li key={i}>{c}</li>)}</ul>),
        languages: make(
            'languages',
            model.languages.length,
            options.languages === 'tags' ? <Tags items={model.languages} /> : <p className="rt-text">{model.languages.join(' · ')}</p>
        ),
    };
};

export const pick = (sections, keys) => keys.map((key) => sections[key]).filter(Boolean);
