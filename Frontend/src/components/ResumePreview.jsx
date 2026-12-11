// src/components/ResumePreview.jsx — renders the chosen template with the resume's accent colour and spacing
import React from 'react';
import ClassicTemplate from './templates/ClassicTemplate';
import ModernTemplate from './templates/ModernTemplate';
import CreativeTemplate from './templates/CreativeTemplate';
import JakesTemplate from './templates/JakesTemplate';
import ExecutiveTemplate from './templates/ExecutiveTemplate';
import TechTemplate from './templates/TechTemplate';
import DesignerTemplate from './templates/DesignerTemplate';
import SimpleTemplate from './templates/SimpleTemplate';
import OverleafTemplate from './templates/OverleafTemplate';
import ElegantTemplate from './templates/ElegantTemplate';
import BoldTemplate from './templates/BoldTemplate';
import TimelineTemplate from './templates/TimelineTemplate';
import { getTemplate, resolveTheme } from '../data/templates';

const TEMPLATE_COMPONENTS = {
    classic: ClassicTemplate,
    modern: ModernTemplate,
    creative: CreativeTemplate,
    jakes: JakesTemplate,
    executive: ExecutiveTemplate,
    tech: TechTemplate,
    designer: DesignerTemplate,
    simple: SimpleTemplate,
    overleaf: OverleafTemplate,
    elegant: ElegantTemplate,
    bold: BoldTemplate,
    timeline: TimelineTemplate,
};

/** `theme` overrides what's stored on the resume (used by the gallery to preview colours). */
const ResumePreview = ({ resumeData = {}, templateId, theme }) => {
    const id = getTemplate(templateId).id;
    const Template = TEMPLATE_COMPONENTS[id];
    const resolved = { ...resolveTheme(id, resumeData), ...theme };

    return (
        <div className="resume-preview-container">
            <Template resumeData={resumeData} theme={resolved} />
        </div>
    );
};

export default ResumePreview;
