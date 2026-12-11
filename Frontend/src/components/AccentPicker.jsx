// src/components/AccentPicker.jsx — toolbar popover for the resume's accent colour.
import React, { useEffect, useId, useRef, useState } from 'react';
import { ACCENT_SWATCHES, isHexColor } from '../resume/theme';
import './AccentPicker.css';

// value '' means "use the template's own colour".
const AccentPicker = ({ value, templateAccent, onChange }) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const panelId = useId();
    const current = isHexColor(value) ? value : templateAccent;

    useEffect(() => {
        if (!open) return undefined;
        const close = (event) => {
            if (event.type === 'keydown' ? event.key === 'Escape' : !rootRef.current?.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('pointerdown', close);
        document.addEventListener('keydown', close);
        return () => {
            document.removeEventListener('pointerdown', close);
            document.removeEventListener('keydown', close);
        };
    }, [open]);

    const choose = (next) => onChange(next === templateAccent ? '' : next);

    return (
        <div className="ap" ref={rootRef}>
            <button
                type="button"
                className="ui-btn ui-btn--ghost ui-btn--sm ap-trigger"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((prev) => !prev)}
                title="Accent colour"
            >
                <span className="ap-dot" style={{ background: current }} />
                <span className="ed-btn-label">Colour</span>
            </button>
            {open && (
                <div className="ap-panel" id={panelId} role="dialog" aria-label="Accent colour">
                    <div className="ap-grid" role="radiogroup" aria-label="Accent colour">
                        {[{ name: 'Template default', value: templateAccent }, ...ACCENT_SWATCHES.filter((s) => s.value !== templateAccent)].map((swatch) => (
                            <button
                                key={swatch.value}
                                type="button"
                                role="radio"
                                aria-checked={current === swatch.value}
                                aria-label={swatch.name}
                                title={swatch.name}
                                className="ap-swatch"
                                style={{ background: swatch.value }}
                                onClick={() => choose(swatch.value)}
                            />
                        ))}
                    </div>
                    <label className="ap-custom">
                        <input type="color" value={current} onChange={(event) => choose(event.target.value)} />
                        Custom colour
                    </label>
                </div>
            )}
        </div>
    );
};

export default AccentPicker;
