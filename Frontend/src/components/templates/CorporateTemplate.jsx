// Corporate — colour top rule, tinted heading bars, crisp sans-serif body.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './CorporateTemplate.css';

const ORDER = ['summary', 'experience', 'skills', 'projects', 'education', 'achievements', 'certifications', 'languages'];

const CorporateTemplate = ({ resume }) => (
    <>
        <header className="co-header">
            <h1 className="co-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="co-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} icons separator="" />
        </header>
        <Sections resume={resume} order={ORDER} titles={{ summary: 'Professional Summary' }} />
    </>
);

export default CorporateTemplate;
