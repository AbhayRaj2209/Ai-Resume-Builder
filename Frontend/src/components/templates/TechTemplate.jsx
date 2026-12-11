// Tech — monospace accents and bordered skill tags for software engineers. Prints on white.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './TechTemplate.css';

const ORDER = ['summary', 'skills', 'experience', 'projects', 'education', 'achievements', 'certifications', 'languages'];

const TechTemplate = ({ resume }) => (
    <>
        <header className="tc-header">
            <h1 className="tc-name">{resume.name || 'Your Name'}</h1>
            {resume.headline && <p className="tc-headline">{resume.headline}</p>}
            <Contacts contacts={resume.contacts} separator="/" />
        </header>
        <Sections
            resume={resume}
            order={ORDER}
            titles={{ summary: 'About' }}
            skillsVariant="chips"
        />
    </>
);

export default TechTemplate;
