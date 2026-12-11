// src/components/TemplateThumb.jsx — a live, scaled-down render of a template on a paper card.
import React, { memo, useLayoutEffect, useRef, useState } from 'react';
import ResumePreview from './ResumePreview';
import { PAPER_WIDTH } from './ScaledPaper';
import { sampleResume } from '../resume/sampleResume';
import './TemplateThumb.css';

const TemplateThumb = ({ templateId, resumeData = sampleResume, accentColor, className = '' }) => {
    const paperRef = useRef(null);
    const [scale, setScale] = useState(0);

    useLayoutEffect(() => {
        const paper = paperRef.current;
        if (!paper) return undefined;
        const measure = () => {
            if (paper.clientWidth > 0) setScale(paper.clientWidth / PAPER_WIDTH);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(paper);
        return () => observer.disconnect();
    }, []);

    return (
        <div className={`tt ${className}`} aria-hidden="true" inert>
            <div ref={paperRef} className="tt-paper">
                {scale > 0 && (
                    <div className="tt-page" style={{ transform: `scale(${scale})` }}>
                        <ResumePreview resumeData={resumeData} templateId={templateId} accentColor={accentColor} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default memo(TemplateThumb);
