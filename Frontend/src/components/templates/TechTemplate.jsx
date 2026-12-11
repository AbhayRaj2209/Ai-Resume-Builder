// src/components/templates/TechTemplate.jsx — monospace accents and code-style section markers
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './TechTemplate.css';

const TechTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'about', experience: 'experience', education: 'education', projects: 'projects', skills: 'stack', achievements: 'achievements', certifications: 'certifications', languages: 'languages' },
        skills: 'tags',
        languages: 'tags',
    });

    return (
        <ResumeRoot id="tech" theme={theme}>
            <header className="tech-header">
                <h1><span className="tech-prompt" aria-hidden="true">&gt;</span>{model.name}<span className="tech-caret" aria-hidden="true" /></h1>
                {model.headline && <p className="rt-headline">{'// '}{model.headline}</p>}
                <Contacts items={model.contacts} iconColor={theme.accent} />
            </header>
            <div className="tech-body">
                <main>{pick(sections, ['summary', 'experience', 'projects', 'achievements'])}</main>
                <aside className="tech-side">{pick(sections, ['skills', 'education', 'certifications', 'languages'])}</aside>
            </div>
        </ResumeRoot>
    );
};

export default TechTemplate;
