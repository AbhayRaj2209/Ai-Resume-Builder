// src/components/TemplatePage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import TemplateThumb from './TemplateThumb';
import { categories, filterTemplates } from '../data/templates';
import { ACCENT_SWATCHES } from '../resume/theme';
import './TemplatePage.css';

// The template's own colour plus a few palette picks, without duplicates.
const swatchesFor = (template) => [
    { name: 'Default', value: template.accent },
    ...ACCENT_SWATCHES.filter((swatch) => swatch.value !== template.accent).slice(0, 4),
];

const TemplatePage = () => {
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [accentById, setAccentById] = useState({});

    const filteredTemplates = filterTemplates(selectedCategory);

    const handleTemplateSelect = (template) => {
        const params = new URLSearchParams({ template: template.id });
        const accent = accentById[template.id];
        if (accent && accent !== template.accent) params.set('accent', accent);
        navigate(`/editor?${params}`);
    };

    return (
        <div className="ui-page tpl">
            <Link to="/" className="tpl-back">
                <Icon name="arrowLeft" size={16} /> Dashboard
            </Link>

            <header className="ui-page-head tpl-head">
                <div>
                    <span className="ui-eyebrow">Templates</span>
                    <h1>Choose a template</h1>
                    <p>Every template is shown with real content. Pick a colour now or change it any time in the editor.</p>
                </div>
            </header>

            <div className="tpl-toolbar">
                <div className="tpl-filters" role="group" aria-label="Filter templates">
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            className="ui-chip"
                            aria-pressed={selectedCategory === category}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
                <span className="tpl-count">
                    {filteredTemplates.length} {filteredTemplates.length === 1 ? 'template' : 'templates'}
                </span>
            </div>

            <div className="tpl-grid">
                {filteredTemplates.map((template, i) => {
                    const accent = accentById[template.id] || template.accent;
                    return (
                        <article
                            key={template.id}
                            className="tpl-card"
                            style={{ '--tpl-color': accent, animationDelay: `${i * 40}ms` }}
                        >
                            <button
                                type="button"
                                className="tpl-preview tt-hover"
                                onClick={() => handleTemplateSelect(template)}
                                aria-label={`Use ${template.name} template`}
                            >
                                <TemplateThumb templateId={template.id} accentColor={accent} />
                                <span className="tpl-use">
                                    Use template <Icon name="arrowRight" size={16} />
                                </span>
                            </button>
                            <div className="tpl-info">
                                <div className="tpl-info-top">
                                    <h3>{template.name}</h3>
                                    <span className="tpl-category">
                                        <span className="tpl-dot" />
                                        {template.category}
                                    </span>
                                </div>
                                <p>{template.description}</p>
                                <div className="tpl-info-foot">
                                    <ul className="tpl-badges">
                                        {template.ats && (
                                            <li className="tpl-badge tpl-badge--ats">
                                                <Icon name="check" size={12} strokeWidth={3} /> ATS-friendly
                                            </li>
                                        )}
                                        <li className="tpl-badge">{template.columns === 1 ? '1 column' : '2 columns'}</li>
                                    </ul>
                                    <div className="tpl-swatches" role="radiogroup" aria-label={`${template.name} colour`}>
                                        {swatchesFor(template).map((swatch) => (
                                            <button
                                                key={swatch.value}
                                                type="button"
                                                role="radio"
                                                aria-checked={accent === swatch.value}
                                                aria-label={swatch.name}
                                                title={swatch.name}
                                                className="tpl-swatch"
                                                style={{ background: swatch.value }}
                                                onClick={() => setAccentById((prev) => ({ ...prev, [template.id]: swatch.value }))}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            {filteredTemplates.length === 0 && (
                <div className="tpl-empty">
                    <Icon name="alert" size={28} />
                    <h3>No templates found</h3>
                    <p>Try selecting a different category.</p>
                </div>
            )}
        </div>
    );
};

export default TemplatePage;
