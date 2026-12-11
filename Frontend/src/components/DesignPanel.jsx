// src/components/DesignPanel.jsx — editor drawer for template, accent colour and spacing
import React, { useEffect, useRef } from 'react';
import Icon from './Icon';
import AccentPicker from './AccentPicker';
import TemplatePreview from './TemplatePreview';
import { templates, densityOptions, sampleResume } from '../data/templates';
import './DesignPanel.css';

const hasContent = (data) => Boolean(data?.name?.trim() || data?.experience?.trim() || data?.summary?.trim());

const DesignPanel = ({
    open,
    onClose,
    resumeData,
    templateId,
    onTemplateChange,
    accent,
    onAccentChange,
    density,
    onDensityChange,
}) => {
    const panelRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        panelRef.current?.focus();
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    // Preview thumbnails with the user's own content once they've started; sample content before that.
    const previewData = hasContent(resumeData) ? resumeData : { ...sampleResume, accentColor: resumeData?.accentColor, density: resumeData?.density };

    return (
        <>
            <div className="dp-backdrop" onClick={onClose} aria-hidden="true" />
            <aside
                ref={panelRef}
                className="dp"
                role="dialog"
                aria-modal="true"
                aria-labelledby="dp-title"
                tabIndex={-1}
            >
                <header className="dp-head">
                    <div>
                        <h2 id="dp-title">Design</h2>
                        <p>Changes apply to the preview instantly.</p>
                    </div>
                    <button type="button" className="ui-icon-btn ui-icon-btn--plain" onClick={onClose} aria-label="Close design panel">
                        <Icon name="x" size={18} />
                    </button>
                </header>

                <div className="dp-body">
                    <section className="dp-group">
                        <h3>Accent colour</h3>
                        <AccentPicker value={accent} onChange={onAccentChange} allowDefault />
                    </section>

                    <section className="dp-group">
                        <h3>Spacing</h3>
                        <div className="dp-segment" role="radiogroup" aria-label="Spacing">
                            {densityOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={density === opt.value}
                                    onClick={() => onDensityChange(opt.value)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                        <p className="dp-hint">Compact fits more on one page; relaxed reads more openly.</p>
                    </section>

                    <section className="dp-group">
                        <h3>Template</h3>
                        <div className="dp-grid" role="radiogroup" aria-label="Template">
                            {templates.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={templateId === t.id}
                                    className="dp-card"
                                    onClick={() => onTemplateChange(t.id)}
                                >
                                    <TemplatePreview templateId={t.id} resumeData={previewData} />
                                    <span className="dp-card-name">
                                        {t.name}
                                        {templateId === t.id && <Icon name="checkCircle" size={14} />}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </section>
                </div>
            </aside>
        </>
    );
};

export default DesignPanel;
