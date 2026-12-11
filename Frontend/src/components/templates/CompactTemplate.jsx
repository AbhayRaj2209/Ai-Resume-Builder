// Compact — dense two-column layout that fits years of experience on one page.
import React from 'react';
import { Contacts, Sections } from '../../resume/blocks';
import './CompactTemplate.css';

const CompactTemplate = ({ resume }) => (
    <>
        <header className="cp-header">
            <div>
                <h1 className="cp-name">{resume.name || 'Your Name'}</h1>
                {resume.headline && <p className="cp-headline">{resume.headline}</p>}
            </div>
            <Contacts contacts={resume.contacts} variant="stack" icons />
        </header>
        <div className="cp-body">
            <main>
                <Sections resume={resume} order={['summary', 'experience', 'projects']} />
            </main>
            <aside>
                <Sections resume={resume} order={['skills', 'education', 'certifications', 'achievements', 'languages']} />
            </aside>
        </div>
    </>
);

export default CompactTemplate;
