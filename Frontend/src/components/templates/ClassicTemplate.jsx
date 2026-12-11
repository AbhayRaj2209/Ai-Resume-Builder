// src/components/templates/ClassicTemplate.jsx — centred serif header, ruled sections, one column
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './ClassicTemplate.css';

const ClassicTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'Professional Summary', skills: 'Technical Skills' },
    });

    return (
        <ResumeRoot id="classic" theme={theme}>
            <header className="classic-header">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
                <Contacts items={model.contacts} separator="•" />
            </header>
            {pick(sections, ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications', 'languages'])}
        </ResumeRoot>
    );
};

export default ClassicTemplate;
