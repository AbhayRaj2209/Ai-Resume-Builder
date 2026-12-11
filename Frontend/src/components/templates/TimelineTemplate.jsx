// src/components/templates/TimelineTemplate.jsx — dates down a vertical timeline, monogram header
import React from 'react';
import { ResumeRoot, Contacts } from './parts';
import { buildSections, pick } from './sections';
import { buildResumeModel } from '../../utils/resumeModel';
import './TimelineTemplate.css';

const TimelineTemplate = ({ resumeData, theme }) => {
    const model = buildResumeModel(resumeData);
    const sections = buildSections(model, { titles: { summary: 'Profile', experience: 'Career' } });

    return (
        <ResumeRoot id="timeline" theme={theme}>
            <header className="timeline-header">
                <div className="timeline-monogram" aria-hidden="true">{model.initials}</div>
                <div className="timeline-identity">
                    <h1>{model.name}</h1>
                    {model.headline && <p className="rt-headline">{model.headline}</p>}
                    <Contacts items={model.contacts} iconColor={theme.accent} />
                </div>
            </header>
            {pick(sections, ['summary', 'experience', 'education', 'projects', 'skills', 'achievements', 'certifications', 'languages'])}
        </ResumeRoot>
    );
};

export default TimelineTemplate;
