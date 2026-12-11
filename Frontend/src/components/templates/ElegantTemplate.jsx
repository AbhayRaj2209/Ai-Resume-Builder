// src/components/templates/ElegantTemplate.jsx — display serif, centred headings with fine ornaments
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './ElegantTemplate.css';

const ElegantTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, { titles: { summary: 'Profile', achievements: 'Distinctions' } });

    return (
        <ResumeRoot id="elegant" theme={theme}>
            <header className="elegant-header">
                <h1>{model.name}</h1>
                {model.headline && <p className="rt-headline">{model.headline}</p>}
                <div className="elegant-ornament" aria-hidden="true"><span /></div>
                <Contacts items={model.contacts} separator="·" />
            </header>
            {pick(sections, ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications', 'languages'])}
        </ResumeRoot>
    );
};

export default ElegantTemplate;
