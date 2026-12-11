// src/components/TemplatePreview.jsx — a real template render, scaled down to fit its container
import React, { useLayoutEffect, useRef, useState } from 'react';
import ResumePreview from './ResumePreview';
import { PAPER_WIDTH } from './ScaledPaper';
import { sampleResume } from '../data/templates';
import './TemplatePreview.css';

const TemplatePreview = ({ templateId, resumeData = sampleResume, theme, className = '' }) => {
    const frameRef = useRef(null);
    const [scale, setScale] = useState(0.3);

    useLayoutEffect(() => {
        const frame = frameRef.current;
        if (!frame) return undefined;
        const measure = () => {
            if (frame.clientWidth > 0) setScale(frame.clientWidth / PAPER_WIDTH);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(frame);
        return () => ro.disconnect();
    }, []);

    return (
        <div ref={frameRef} className={`tp-frame ${className}`.trim()} aria-hidden="true" inert>
            <div className="tp-page ed-paper" style={{ width: PAPER_WIDTH, transform: `scale(${scale})` }}>
                <ResumePreview resumeData={resumeData} templateId={templateId} theme={theme} />
            </div>
        </div>
    );
};

export default TemplatePreview;
