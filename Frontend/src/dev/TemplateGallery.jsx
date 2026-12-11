// src/dev/TemplateGallery.jsx — development-only page that renders every template at full size
// with sample data, for checking designs side by side. Served at /dev/templates in `npm run dev`.
// ?only=<id> renders one template; ?accent=<hex without #> overrides the colour.
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ResumePreview from '../components/ResumePreview';
import { templates } from '../data/templates';
import { sampleResume } from '../resume/sampleResume';

const TemplateGallery = () => {
    const [params] = useSearchParams();
    const only = params.get('only');
    const accent = params.get('accent') ? `#${params.get('accent')}` : undefined;
    const shown = only ? templates.filter((t) => t.id === only) : templates;

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, padding: only ? 0 : 24, background: '#e7eaf2' }}>
            {shown.map((template) => (
                <figure key={template.id} id={template.id} style={{ margin: 0 }}>
                    {!only && <figcaption style={{ font: '600 14px Inter, sans-serif', marginBottom: 8 }}>{template.name}</figcaption>}
                    <div style={{ boxShadow: only ? 'none' : '0 4px 16px rgba(0,0,0,.12)' }}>
                        <ResumePreview resumeData={sampleResume} templateId={template.id} accentColor={accent} />
                    </div>
                </figure>
            ))}
        </div>
    );
};

export default TemplateGallery;
