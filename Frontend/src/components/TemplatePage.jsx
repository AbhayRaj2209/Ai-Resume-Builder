// src/components/TemplatePage.jsx — template gallery with live previews and colour choice
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import TemplatePreview from './TemplatePreview';
import AccentPicker from './AccentPicker';
import { templates, categories } from '../data/templates';
import './TemplatePage.css';

const TemplatePage = () => {
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [accent, setAccent] = useState('');

    const filteredTemplates = selectedCategory === 'All'
        ? templates
        : templates.filter((t) => t.category === selectedCategory);

    const handleTemplateSelect = (templateId) => {
        const params = new URLSearchParams({ template: templateId });
        if (accent) params.set('accent', accent);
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
                    <p>
                        {templates.length} professionally designed layouts. Pick a colour to preview every
                        template in it — you can change template, colour and spacing any time in the editor.
                    </p>
                </div>
            </header>

            <div className="tpl-toolbar">
                <div className="tpl-filters" role="group" aria-label="Filter by category">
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
                <div className="tpl-colour">
                    <span className="tpl-colour-label">Colour</span>
                    <AccentPicker value={accent} onChange={setAccent} allowDefault size="sm" />
                </div>
            </div>

            <div className="tpl-grid">
                {filteredTemplates.map((template, i) => (
                    <button
                        key={template.id}
                        type="button"
                        className="tpl-card"
                        style={{ '--tpl-color': accent || template.color, animationDelay: `${i * 40}ms` }}
                        onClick={() => handleTemplateSelect(template.id)}
                        aria-label={`Use ${template.name} template`}
                    >
                        <div className="tpl-preview">
                            <TemplatePreview
                                templateId={template.id}
                                theme={accent ? { accent } : undefined}
                                className="tpl-paper"
                            />
                            {template.isNew && <span className="tpl-new">New</span>}
                            <span className="tpl-use">
                                Use template <Icon name="arrowRight" size={16} />
                            </span>
                        </div>
                        <div className="tpl-info">
                            <div className="tpl-info-top">
                                <h3>{template.name}</h3>
                                <span className="tpl-category">
                                    <span className="tpl-dot" />
                                    {template.category}
                                </span>
                            </div>
                            <p>{template.description}</p>
                            <ul className="tpl-tags">
                                {template.tags.filter((tag) => tag !== 'New').map((tag) => (
                                    <li key={tag} className={tag === 'ATS-friendly' ? 'is-ats' : ''}>
                                        {tag === 'ATS-friendly' && <Icon name="shield" size={12} />}
                                        {tag}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </button>
                ))}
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
