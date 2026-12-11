// src/components/templates/OverleafTemplate.jsx — academic CV with LaTeX-style typography
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './OverleafTemplate.css';

const OverleafTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, {
        titles: { summary: 'Research Interests', experience: 'Experience', achievements: 'Honours & Awards' },
    });

    return (
        <ResumeRoot id="overleaf" theme={theme}>
            <header className="overleaf-header">
                <div>
                    <h1>{model.name}</h1>
                    {model.headline && <p className="rt-headline">{model.headline}</p>}
                </div>
                <Contacts items={model.contacts} />
            </header>
            {pick(sections, ['summary', 'education', 'experience', 'projects', 'achievements', 'skills', 'certifications', 'languages'])}
        </ResumeRoot>
    );
};

export default OverleafTemplate;
