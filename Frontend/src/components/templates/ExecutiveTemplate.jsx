// src/components/templates/ExecutiveTemplate.jsx — full-width banner and core-competencies grid
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './ExecutiveTemplate.css';

const ExecutiveTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'Executive Profile', skills: 'Core Competencies', experience: 'Professional Experience', achievements: 'Key Achievements' },
        skills: 'list',
    });

    return (
        <ResumeRoot id="executive" theme={theme}>
            <header className="exec-banner">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
                <Contacts items={model.contacts} iconColor="#ffffff" />
            </header>
            <div className="exec-body">
                {pick(sections, ['summary', 'skills', 'experience', 'achievements', 'projects', 'education', 'certifications', 'languages'])}
            </div>
        </ResumeRoot>
    );
};

export default ExecutiveTemplate;
