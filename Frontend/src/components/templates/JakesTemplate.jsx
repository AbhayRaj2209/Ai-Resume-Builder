// Jake's Resume — the dense LaTeX one-pager: small-caps rules, org/dates then role/location.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './JakesTemplate.css';

const ORDER = ['summary', 'education', 'experience', 'projects', 'skills', 'achievements', 'certifications', 'languages'];

const JakesTemplate = ({ resume }) => (
    <>
        <header className="jk-header">
            <h1 className="jk-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="jk-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} />
        </header>
        <Sections
            resume={resume}
            order={ORDER}
            titles={{ skills: 'Technical Skills' }}
            entryVariant="stacked"
        />
    </>
);

export default JakesTemplate;
