// Executive — dark colour banner with a serif name, letter-spaced headings, highlighted profile.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './ExecutiveTemplate.css';

const ORDER = ['summary', 'experience', 'achievements', 'projects', 'education', 'skills', 'certifications', 'languages'];

const ExecutiveTemplate = ({ resume }) => (
    <>
        <header className="ex-header">
            <h1 className="ex-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="ex-headline">{resume.headline}</p>}
        </header>
        <div className="ex-contact-bar">
            <Contacts contacts={resume.contacts} icons />
        </div>
        <main className="ex-body">
            <Sections
                resume={resume}
                order={ORDER}
                titles={{ summary: 'Executive Profile', achievements: 'Key Achievements', skills: 'Core Competencies' }}
            />
        </main>
    </>
);

export default ExecutiveTemplate;
