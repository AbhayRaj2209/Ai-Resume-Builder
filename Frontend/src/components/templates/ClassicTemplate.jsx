// Classic — centred serif header, ruled small-caps headings, single column.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './ClassicTemplate.css';

const ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications', 'languages'];

const ClassicTemplate = ({ resume }) => (
    <>
        <header className="cl-header">
            <h1 className="cl-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="cl-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} />
        </header>
        <Sections resume={resume} order={ORDER} titles={{ summary: 'Professional Summary' }} />
    </>
);

export default ClassicTemplate;
