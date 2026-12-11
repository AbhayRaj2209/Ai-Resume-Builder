// Timeline — oversized name, experience on a vertical timeline, details in a right sidebar.
import React from 'react';
import { Contacts, Section, Sections } from '../../resume/blocks';
import './DesignerTemplate.css';

const DesignerTemplate = ({ resume }) => (
    <>
        <main className="dg-main">
            <header>
                <h1 className="dg-name">{resume.name || 'Your Name'}</h1>
                {resume.headline && <p className="dg-headline">{resume.headline}</p>}
            </header>
            <Sections resume={resume} order={['summary', 'experience', 'projects', 'achievements']} titles={{ summary: 'About Me' }} />
        </main>
        <aside className="dg-side">
            {resume.contacts.length > 0 && (
                <Section id="contact" title="Contact">
                    <Contacts contacts={resume.contacts} variant="stack" icons />
                </Section>
            )}
            <Sections resume={resume} order={['skills', 'education', 'certifications', 'languages']} skillsVariant="chips" />
        </aside>
    </>
);

export default DesignerTemplate;
