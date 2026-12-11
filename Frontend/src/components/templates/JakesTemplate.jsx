// src/components/templates/JakesTemplate.jsx — the dense LaTeX-style one-pager
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './JakesTemplate.css';

const JakesTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, { titles: { skills: 'Technical Skills' } });

    return (
        <ResumeRoot id="jakes" theme={theme}>
            <header className="jakes-header">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
                <Contacts items={model.contacts} separator="|" />
            </header>
            {pick(sections, ['summary', 'education', 'experience', 'projects', 'skills', 'achievements', 'certifications', 'languages'])}
        </ResumeRoot>
    );
};

export default JakesTemplate;
