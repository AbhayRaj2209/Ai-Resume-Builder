// Modern — tinted sidebar with initials, contact and skills; experience in the main column.
import React from 'react';
import { Contacts, Section, Sections } from '../../resume/blocks';
import { initials } from '../../resume/model';
import './ModernTemplate.css';

const ModernTemplate = ({ resume }) => (
    <>
        <aside className="md-side">
            <div className="md-avatar" aria-hidden="true">{initials(resume.name)}</div>
            {resume.contacts.length > 0 && (
                <Section id="contact" title="Contact">
                    <Contacts contacts={resume.contacts} variant="stack" icons />
                </Section>
            )}
            <Sections resume={resume} order={['skills', 'languages', 'certifications']} skillsVariant="chips" />
        </aside>
        <main className="md-main">
            <header>
                <h1 className="md-name">{resume.name || 'Your Name'}</h1>
                {resume.headline && <p className="md-headline">{resume.headline}</p>}
            </header>
            <Sections
                resume={resume}
                order={['summary', 'experience', 'projects', 'education', 'achievements']}
                titles={{ summary: 'Profile' }}
            />
        </main>
    </>
);

export default ModernTemplate;
