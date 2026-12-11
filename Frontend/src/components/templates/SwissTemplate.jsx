// Swiss — section labels in a left column, content on a strict grid.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './SwissTemplate.css';

const ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications', 'languages'];

const SwissTemplate = ({ resume }) => (
    <>
        <header className="sw-header">
            <h1 className="sw-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="sw-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} separator="" />
        </header>
        <Sections resume={resume} order={ORDER} titles={{ summary: 'Profile' }} />
    </>
);

export default SwissTemplate;
