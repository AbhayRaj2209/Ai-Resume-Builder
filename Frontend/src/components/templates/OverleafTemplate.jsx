// Academic CV — split header, dates in a left gutter, education first.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './OverleafTemplate.css';

const ORDER = ['summary', 'education', 'experience', 'projects', 'achievements', 'certifications', 'skills', 'languages'];

const OverleafTemplate = ({ resume }) => (
    <>
        <header className="ol-header">
            <div>
                <h1 className="ol-name">{resume.name || 'Your Name'}</h1>
                {resume.headline && <p className="ol-headline">{resume.headline}</p>}
            </div>
            <Contacts contacts={resume.contacts} variant="stack" />
        </header>
        <Sections
            resume={resume}
            order={ORDER}
            titles={{ summary: 'Profile', achievements: 'Honours & Awards' }}
            entryVariant="gutter"
        />
    </>
);

export default OverleafTemplate;
