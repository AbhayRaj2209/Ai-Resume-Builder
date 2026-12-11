// Simple — plain single column with generous whitespace; the safest choice for ATS uploads.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './SimpleTemplate.css';

const ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications', 'languages'];

const SimpleTemplate = ({ resume }) => (
    <>
        <header className="sm-header">
            <h1 className="sm-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="sm-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} separator="·" />
        </header>
        <Sections resume={resume} order={ORDER} />
    </>
);

export default SimpleTemplate;
