// src/components/templates/BoldTemplate.jsx — colour-block header, oversized name, two-column body
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './BoldTemplate.css';

const BoldTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'Who I Am' },
        skills: 'tags',
        languages: 'tags',
    });

    return (
        <ResumeRoot id="bold" theme={theme}>
            <header className="bold-header">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
            </header>
            {model.contacts.length > 0 && (
                <div className="bold-contact-bar">
                    <Contacts items={model.contacts} iconColor="#ffffff" />
                </div>
            )}
            <div className="bold-body">
                <main>{pick(sections, ['summary', 'experience', 'projects'])}</main>
                <aside className="bold-side">{pick(sections, ['skills', 'education', 'achievements', 'certifications', 'languages'])}</aside>
            </div>
        </ResumeRoot>
    );
};

export default BoldTemplate;
