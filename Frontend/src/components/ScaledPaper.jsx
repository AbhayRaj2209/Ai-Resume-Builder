// src/components/ScaledPaper.jsx — renders a true-size page and scales it to fit its container
import React, { useLayoutEffect, useRef, useState } from 'react';

export const PAPER_WIDTH = 816; // 8.5in @ 96dpi — the width every template is designed for
export const PAPER_HEIGHT = 1056; // 11in @ 96dpi
// Printed pages get a 0.5in margin top and bottom, except the top of page 1 (full-bleed headers).
// Keep in sync with @page in ResumeBuilder.css and the .rs min-height in resume/base.css.
export const PRINT_MARGIN = 48;
export const FIRST_PAGE_HEIGHT = PAPER_HEIGHT - PRINT_MARGIN;
const NEXT_PAGE_HEIGHT = PAPER_HEIGHT - 2 * PRINT_MARGIN;

// Content offsets where printed pages break.
const pageBreakOffsets = (contentHeight) => {
    const breaks = [];
    for (let top = FIRST_PAGE_HEIGHT; top < contentHeight - 1; top += NEXT_PAGE_HEIGHT) breaks.push(top);
    return breaks;
};

const ScaledPaper = ({ children, padding = 32 }) => {
    const containerRef = useRef(null);
    const innerRef = useRef(null);
    const [scale, setScale] = useState(1);
    const [paperHeight, setPaperHeight] = useState(FIRST_PAGE_HEIGHT);
    // Guides where each printed page ends; hidden when printing.
    const pageBreaks = pageBreakOffsets(paperHeight);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const inner = innerRef.current;
        if (!container || !inner) return undefined;

        const measure = () => {
            const available = container.clientWidth - padding * 2;
            if (available > 0) setScale(Math.min(1, available / PAPER_WIDTH));
            setPaperHeight(inner.offsetHeight);
        };

        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(container);
        ro.observe(inner);
        return () => ro.disconnect();
    }, [padding]);

    return (
        <div ref={containerRef} className="ed-scaler" style={{ '--ed-pad': `${padding}px` }}>
            <div
                className="ed-scaler-box"
                style={{ width: PAPER_WIDTH * scale, height: paperHeight * scale }}
            >
                <div
                    ref={innerRef}
                    className="ed-scaler-inner"
                    data-preview-scale=""
                    style={{ width: PAPER_WIDTH, transform: `scale(${scale})` }}
                >
                    <div className="ed-paper">
                        {children}
                    </div>
                    {pageBreaks.map((top, i) => (
                        <div key={top} className="ed-page-break" style={{ top }} aria-hidden="true">
                            <span>Page {i + 2}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ScaledPaper;
