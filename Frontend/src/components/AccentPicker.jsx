// src/components/AccentPicker.jsx — swatch row for the resume accent colour
import React from 'react';
import Icon from './Icon';
import { accentPalette } from '../data/templates';
import './AccentPicker.css';

/** value '' means "template default" (offered when allowDefault is set). */
const AccentPicker = ({ value, onChange, allowDefault = false, size = 'md', label = 'Accent colour' }) => {
    const current = (value || '').toLowerCase();
    const isCustom = current && !accentPalette.some((c) => c.value === current);

    return (
        <div className={`ap ap--${size}`} role="radiogroup" aria-label={label}>
            {allowDefault && (
                <button
                    type="button"
                    role="radio"
                    aria-checked={!current}
                    className="ap-swatch ap-swatch--default"
                    title="Template default"
                    onClick={() => onChange('')}
                >
                    <span className="sr-only">Template default</span>
                </button>
            )}
            {accentPalette.map((c) => (
                <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={current === c.value}
                    className="ap-swatch"
                    style={{ '--ap-color': c.value }}
                    title={c.name}
                    onClick={() => onChange(c.value)}
                >
                    <Icon name="check" size={12} strokeWidth={3} />
                    <span className="sr-only">{c.name}</span>
                </button>
            ))}
            <label
                className="ap-swatch ap-swatch--custom"
                title="Custom colour"
                data-active={isCustom ? 'true' : undefined}
                style={isCustom ? { '--ap-color': current } : undefined}
            >
                <input
                    type="color"
                    value={isCustom ? current : '#4f46e5'}
                    onChange={(e) => onChange(e.target.value)}
                    aria-label="Custom colour"
                />
                <Icon name="plus" size={12} strokeWidth={3} />
            </label>
        </div>
    );
};

export default AccentPicker;
