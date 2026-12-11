// src/components/ResumePreview.jsx — renders resume data with a template and accent colour.
import React, { useMemo } from 'react';
// Base styles must load before the template stylesheets (pulled in by the registry) so templates override them.
import '../resume/base.css';
import { getTemplate } from '../data/templates';
import { templateComponents } from '../resume/registry';
import { normalizeResume } from '../resume/model';
import { isHexColor, themeVars } from '../resume/theme';

const ResumePreview = ({ resumeData, templateId, accentColor }) => {
    const template = getTemplate(templateId);
    const Template = templateComponents[template.id];
    const resume = useMemo(() => normalizeResume(resumeData), [resumeData]);
    const accent = isHexColor(accentColor) ? accentColor : template.accent;

    return (
        <div className={`rs rs-${template.id}`} style={themeVars(accent)}>
            <Template resume={resume} />
        </div>
    );
};

export default ResumePreview;
