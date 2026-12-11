// src/components/templates/ModernTemplate.jsx — tinted sidebar with contact & skills, focused main column
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './ModernTemplate.css';

const ModernTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'Profile' },
        skills: 'tags',
        languages: 'tags',
    });

    return (
        <ResumeRoot id="modern" theme={theme}>
            <aside className="modern-side">
                {model.contacts.length > 0 && (
                    <section className="rt-section rt-section--contact">
                        <h2 className="rt-heading"><span>Contact</span></h2>
                        <Contacts items={model.contacts} iconColor={theme.accent} />
                    </section>
                )}
                {pick(sections, ['skills', 'languages', 'certifications'])}
            </aside>
            <main className="modern-main">
                <header className="modern-header">
                    <h1>{model.name}</h1>
                    {model.headline && <p className="rt-headline">{model.headline}</p>}
                </header>
                {pick(sections, ['summary', 'experience', 'projects', 'education', 'achievements'])}
            </main>
        </ResumeRoot>
    );
};

export default ModernTemplate;
