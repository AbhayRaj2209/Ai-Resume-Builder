// src/components/templates/CreativeTemplate.jsx — accent stripe, main column + side rail
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './CreativeTemplate.css';

const CreativeTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'Hello', achievements: 'Awards' },
        skills: 'tags',
    });

    return (
        <ResumeRoot id="creative" theme={theme}>
            <header className="creative-header">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
                <Contacts items={model.contacts} iconColor={theme.accent} />
            </header>
            <div className="creative-body">
                <main className="creative-main">
                    {pick(sections, ['summary', 'experience', 'projects'])}
                </main>
                <aside className="creative-rail">
                    {pick(sections, ['skills', 'education', 'certifications', 'achievements', 'languages'])}
                </aside>
            </div>
        </ResumeRoot>
    );
};

export default CreativeTemplate;
