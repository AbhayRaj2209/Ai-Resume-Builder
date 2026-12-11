// src/components/templates/SimpleTemplate.jsx — margin-column labels, lots of whitespace
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './SimpleTemplate.css';

const SimpleTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, { titles: { summary: 'Profile' } });

    return (
        <ResumeRoot id="simple" theme={theme}>
            <header className="simple-header">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
                <Contacts items={model.contacts} />
            </header>
            {pick(sections, ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications', 'languages'])}
        </ResumeRoot>
    );
};

export default SimpleTemplate;
