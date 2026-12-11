// Creative — full-bleed colour header, two columns below.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './CreativeTemplate.css';

const CreativeTemplate = ({ resume }) => (
    <>
        <header className="cr-header">
            <h1 className="cr-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="cr-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} icons />
        </header>
        <div className="cr-body">
            <main>
                <Sections resume={resume} order={['summary', 'experience', 'projects']} titles={{ summary: 'About Me' }} />
            </main>
            <aside>
                <Sections
                    resume={resume}
                    order={['skills', 'education', 'certifications', 'achievements', 'languages']}
                    skillsVariant="chips"
                />
            </aside>
        </div>
    </>
);

export default CreativeTemplate;
