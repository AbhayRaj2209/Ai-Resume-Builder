// src/components/templates/DesignerTemplate.jsx — solid colour sidebar, monogram, timeline experience
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './DesignerTemplate.css';

const DesignerTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'About Me', projects: 'Selected Work', achievements: 'Highlights' },
        skills: 'list',
    });

    return (
        <ResumeRoot id="designer" theme={theme}>
            <aside className="designer-side">
                <div className="designer-monogram" aria-hidden="true">{model.initials}</div>
                {model.contacts.length > 0 && (
                    <section className="rt-section rt-section--contact">
                        <h2 className="rt-heading"><span>Contact</span></h2>
                        <Contacts items={model.contacts} iconColor="#ffffff" />
                    </section>
                )}
                {pick(sections, ['skills', 'languages', 'certifications'])}
            </aside>
            <main className="designer-main">
                <header className="designer-header">
                    <h1>{model.name}</h1>
                    {model.headline && <p className="rt-headline">{model.headline}</p>}
                </header>
                {pick(sections, ['summary', 'experience', 'projects', 'education', 'achievements'])}
            </main>
        </ResumeRoot>
    );
};

export default DesignerTemplate;
