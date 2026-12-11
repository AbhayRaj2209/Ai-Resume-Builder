// src/components/ATSScoreChecker.jsx
import React, { useRef, useState } from 'react';
import Icon from './Icon';
import { API_BASE_URL, authHeaders, handleSessionExpired } from '../utils/auth';
import './ATSScoreChecker.css';

const MAX_SIZE_MB = 10;

const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getScoreTone = (score) => {
    if (score >= 80) return 'good';
    if (score >= 60) return 'fair';
    return 'poor';
};

const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Needs improvement';
};

const getScoreSummary = (score) => {
    if (score >= 80) return 'Your resume has strong structure and content signals. This is guidance, not an ATS or hiring prediction.';
    if (score >= 60) return 'A solid base — a few targeted changes may improve readability and completeness.';
    return 'Some structure or content improvements may help applicant tracking systems read your resume.';
};

const ScoreRing = ({ score }) => {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.max(0, Math.min(100, Number(score) || 0));
    const offset = circumference * (1 - clamped / 100);
    return (
        <div className={`ats-ring ats-ring--${getScoreTone(clamped)}`}>
            <svg viewBox="0 0 128 128" aria-hidden="true">
                <circle className="ats-ring-track" cx="64" cy="64" r={radius} />
                <circle
                    className="ats-ring-value"
                    cx="64"
                    cy="64"
                    r={radius}
                    strokeDasharray={circumference}
                    style={{ '--ring-offset': offset, '--ring-full': circumference }}
                />
            </svg>
            <div className="ats-ring-label">
                <strong>{clamped}</strong>
                <span>/ 100</span>
            </div>
        </div>
    );
};

const ResultList = ({ items, empty }) => (
    <ul className="ats-list">
        {items?.length > 0
            ? items.map((item, idx) => <li key={idx}>{item}</li>)
            : <li className="ats-list-empty">{empty}</li>}
    </ul>
);

const CategoryBreakdown = ({ categories }) => (
    <div className="ats-panel ats-panel--wide ui-card">
        <h3><span><Icon name="target" size={18} /></span> Score breakdown</h3>
        <div className="ats-categories">
            {categories.map((category) => (
                <details className={`ats-category ats-category--${getScoreTone(category.score)}`} key={category.key}>
                    <summary>
                        <span className="ats-category-name">{category.label}</span>
                        <span className="ats-category-bar" aria-hidden="true">
                            <span style={{ width: `${category.score}%` }} />
                        </span>
                        <span className="ats-category-score">{category.score}%</span>
                        <span className="ats-category-issues">
                            {category.issues === 0 ? 'No issues' : `${category.issues} issue${category.issues === 1 ? '' : 's'}`}
                        </span>
                    </summary>
                    <ul className="ats-checks">
                        {category.checks.map((item) => (
                            <li key={item.key} className={item.passed ? 'is-passed' : 'is-failed'}>
                                <Icon name={item.passed ? 'checkCircle' : 'alert'} size={16} />
                                <div>
                                    <strong>{item.label}</strong>
                                    <p>{item.message}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </details>
            ))}
        </div>
    </div>
);

const ATSScoreChecker = () => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [pdfFile, setPdfFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [aiConsent, setAiConsent] = useState(false);
    const [error, setError] = useState('');
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef(null);

    const selectFile = (file) => {
        if (!file) return;
        setError('');

        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
            setError('Please upload a PDF file only.');
            return;
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`That file is ${formatSize(file.size)}. The maximum size is ${MAX_SIZE_MB} MB.`);
            return;
        }
        setPdfFile(file);
        setResult(null);
    };

    const clearFile = () => {
        setPdfFile(null);
        setResult(null);
        setError('');
        if (inputRef.current) inputRef.current.value = '';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        selectFile(e.dataTransfer.files?.[0]);
    };

    const handleCheck = async () => {
        if (!pdfFile) {
            setError('Please upload your resume first.');
            return;
        }

        setLoading(true);
        setResult(null);
        setError('');

        try {
            const formData = new FormData();
            formData.append('resume', pdfFile);
            formData.append('jobDescription', jobDescription);
            formData.append('aiConsent', String(aiConsent));
            formData.append('adultConfirmed', String(aiConsent));

            const response = await fetch(`${API_BASE_URL}/api/ats/check`, {
                method: 'POST',
                headers: authHeaders(),
                body: formData,
            });

            if (response.status === 401) {
                handleSessionExpired();
                return;
            }

            const responseBody = await response.text();
            let data;
            try {
                data = JSON.parse(responseBody);
            } catch {
                data = { message: responseBody };
            }

            if (data.success) {
                setResult({
                    ...data.atsScore,
                    jobMatch: data.jobMatch || null,
                    aiStatus: data.aiStatus || null,
                });
                requestAnimationFrame(() => {
                    document.getElementById('ats-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            } else {
                if (data.atsScore) {
                    setResult({
                        ...data.atsScore,
                        jobMatch: null,
                        aiStatus: data.aiStatus || null,
                    });
                }
                setError(data.atsScore
                    ? (data.message || 'Gemini review failed, but your local score is ready.')
                    : `Failed to analyze resume: ${data.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.error('Error checking ATS score:', err);
            setError('An error occurred while analyzing your resume. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ui-page ats">
            <header className="ui-page-head ats-head">
                <div>
                    <span className="ui-eyebrow">ATS Score Checker</span>
                    <h1>How well will your resume parse?</h1>
                    <p>
                        Your local readiness score always runs. Gemini provides a separate job-match review only when
                        you add a job description, opt in, and configure the backend API key.
                    </p>
                </div>
            </header>

            <div className="ats-upload-card ui-card">
                <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => selectFile(e.target.files?.[0])}
                    id="resume-file"
                    className="sr-only"
                />

                {!pdfFile ? (
                    <label
                        htmlFor="resume-file"
                        className={`ats-drop${dragging ? ' is-dragging' : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                    >
                        <span className="ats-drop-icon"><Icon name="upload" size={26} /></span>
                        <strong>
                            <span className="ats-drop-cta">Click to upload</span> or drag and drop
                        </strong>
                        <span className="ats-drop-hint">PDF only · up to {MAX_SIZE_MB} MB</span>
                    </label>
                ) : (
                    <div className="ats-file">
                        <span className="ats-file-icon"><Icon name="file" size={22} /></span>
                        <div className="ats-file-meta">
                            <strong title={pdfFile.name}>{pdfFile.name}</strong>
                            <span>{formatSize(pdfFile.size)} · Ready to analyze</span>
                        </div>
                        <button
                            type="button"
                            className="ui-icon-btn ui-icon-btn--plain"
                            onClick={clearFile}
                            aria-label="Remove file"
                            title="Remove file"
                            disabled={loading}
                        >
                            <Icon name="x" size={18} />
                        </button>
                    </div>
                )}

                <div className="ats-job-description">
                    <label className="ui-label" htmlFor="ats-job-description">
                        Target job description <span className="ats-optional">(optional)</span>
                    </label>
                    <textarea
                        id="ats-job-description"
                        className="ui-textarea"
                        rows={5}
                        maxLength={12000}
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste the job description to see role-specific keyword matches and improvement suggestions."
                    />
                    <span className="ui-hint">{jobDescription.length.toLocaleString()} / 12,000 characters</span>
                </div>

                <label className="ats-ai-consent">
                    <input
                        type="checkbox"
                        checked={aiConsent}
                        onChange={(e) => setAiConsent(e.target.checked)}
                        disabled={!jobDescription.trim() || loading}
                    />
                    <span>
                        I am 18 or older and consent to send the extracted resume text and job description to Gemini.
                        I will use anonymized/test data only. Free-tier access depends on Google project eligibility;
                        if billing is required, paid usage may incur charges. Review Google’s{' '}
                        <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noreferrer">
                            terms
                        </a>{' '}
                        and <a href="https://aistudio.google.com/billing" target="_blank" rel="noreferrer">
                            billing information
                        </a>.
                    </span>
                </label>

                {error && (
                    <div className="ui-alert ui-alert--error" role="alert">
                        <Icon name="alert" size={18} />
                        <span>{error}</span>
                    </div>
                )}

                <div className="ats-upload-foot">
                    <p className="ats-privacy">
                        <Icon name="shield" size={15} /> Local scoring is the default. Gemini is only called with the opt-in above.
                    </p>
                    <button
                        type="button"
                        className="ui-btn ui-btn--primary ui-btn--lg"
                        onClick={handleCheck}
                        disabled={loading || !pdfFile}
                    >
                        {loading ? (
                            <>
                                <span className="ui-spinner" /> Analyzing…
                            </>
                        ) : (
                            <>
                                <Icon name="sparkles" size={18} /> Get ATS score
                            </>
                        )}
                    </button>
                </div>
            </div>

            {loading && (
                <div className="ats-loading ui-card" aria-live="polite">
                    <span className="ui-spinner ui-spinner--lg" />
                    <div>
                        <strong>Reading your resume…</strong>
                        <p>Checking structure and content locally{aiConsent ? ' and preparing the optional Gemini review' : ''}.</p>
                    </div>
                </div>
            )}

            {result && (
                <section id="ats-results" className="ats-results" aria-label="ATS analysis results">
                    <div className={`ats-summary ui-card ats-summary--${getScoreTone(result.score)}`}>
                        <ScoreRing score={result.score} />
                        <div className="ats-summary-text">
                            <span className="ats-score-badge">{getScoreLabel(result.score)}</span>
                            <h2>Resume readiness score: {result.score}/100</h2>
                            <p>{getScoreSummary(result.score)}</p>
                            {typeof result.issueCount === 'number' && (
                                <p className="ats-issue-count">
                                    {result.issueCount === 0 ? 'No issues found' : `${result.issueCount} issue${result.issueCount === 1 ? '' : 's'} to fix`}
                                </p>
                            )}
                            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={clearFile}>
                                <Icon name="refresh" size={15} /> Check another resume
                            </button>
                        </div>
                    </div>

                    {result.aiStatus?.message && (
                        <div className={`ats-ai-status ats-ai-status--${result.aiStatus.code}`} role="status">
                            {result.aiStatus.message}
                            {result.aiStatus.code === 'billing_required' && (
                                <>
                                    {' '}
                                    <a href="https://aistudio.google.com/billing" target="_blank" rel="noreferrer">
                                        Manage Google AI Studio billing
                                    </a>
                                </>
                            )}
                        </div>
                    )}

                    {result.categories?.length > 0 && <CategoryBreakdown categories={result.categories} />}

                    {result.keywordMatch && !result.jobMatch && (
                        <>
                            <div className="ats-panel ats-panel--info ui-card">
                                <h3><span><Icon name="target" size={18} /></span> Job description keyword match</h3>
                                <p className="ats-job-match-score">{result.keywordMatch.score}/100</p>
                                <p className="ats-panel-text">
                                    Your resume mentions {result.keywordMatch.matchedKeywords.length} of the{' '}
                                    {result.keywordMatch.matchedKeywords.length + result.keywordMatch.missingKeywords.length} skills
                                    this job description asks for.
                                </p>
                                <p className="ats-ai-disclaimer">Local keyword check, separate from the readiness score. Only add skills you actually have.</p>
                            </div>

                            <div className="ats-grid">
                                <div className="ats-panel ats-panel--good ui-card">
                                    <h3><span><Icon name="checkCircle" size={18} /></span> Matched job keywords</h3>
                                    <ResultList items={result.keywordMatch.matchedKeywords} empty="None of the job's listed skills were found." />
                                </div>
                                <div className="ats-panel ats-panel--warn ui-card">
                                    <h3><span><Icon name="alert" size={18} /></span> Missing job keywords</h3>
                                    <ResultList items={result.keywordMatch.missingKeywords} empty="Your resume covers every listed skill." />
                                </div>
                            </div>
                        </>
                    )}

                    {result.jobMatch && (
                        <>
                            <div className="ats-panel ats-panel--info ui-card">
                                <h3><span><Icon name="target" size={18} /></span> Job description match</h3>
                                <p className="ats-job-match-score">{result.jobMatch.jobMatchScore}/100</p>
                                <p className="ats-panel-text">{result.jobMatch.summary}</p>
                                <p className="ats-ai-disclaimer">Gemini estimate, separate from the local readiness score; not a hiring prediction.</p>
                            </div>

                            <div className="ats-grid">
                                <div className="ats-panel ats-panel--good ui-card">
                                    <h3><span><Icon name="checkCircle" size={18} /></span> Matched job keywords</h3>
                                    <ResultList items={result.jobMatch.matchedKeywords} empty="No strong keyword matches were identified." />
                                </div>
                                <div className="ats-panel ats-panel--warn ui-card">
                                    <h3><span><Icon name="alert" size={18} /></span> Keywords to consider</h3>
                                    <ResultList items={result.jobMatch.missingKeywords} empty="No important missing keywords were identified." />
                                </div>
                            </div>

                            {result.jobMatch.improvementSuggestions?.length > 0 && (
                                <div className="ats-panel ats-panel--accent ats-panel--wide ui-card">
                                    <h3><span><Icon name="edit" size={18} /></span> Resume improvement suggestions</h3>
                                    <p className="ats-panel-text ats-ai-disclaimer">
                                        Suggestions are drafts grounded in your resume. Verify every detail and metric before using them.
                                    </p>
                                    <div className="ats-rewrite-list">
                                        {result.jobMatch.improvementSuggestions.map((suggestion, index) => (
                                            <article className="ats-rewrite" key={`${suggestion.section}-${index}`}>
                                                <h4>{suggestion.section}</h4>
                                                {suggestion.original && (
                                                    <p><strong>Current:</strong> {suggestion.original}</p>
                                                )}
                                                {suggestion.rewrite
                                                    ? <p><strong>Suggested rewrite:</strong> {suggestion.rewrite}</p>
                                                    : <p><strong>Next step:</strong> {suggestion.reason}</p>}
                                                {suggestion.rewrite && <p className="ats-rewrite-reason">{suggestion.reason}</p>}
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div className="ats-grid">
                        <div className="ats-panel ats-panel--good ui-card">
                            <h3><span><Icon name="checkCircle" size={18} /></span> Strengths</h3>
                            <ResultList items={result.strengths} empty="Upload a complete resume for detailed analysis." />
                        </div>

                        <div className="ats-panel ats-panel--warn ui-card">
                            <h3><span><Icon name="alert" size={18} /></span> Areas for improvement</h3>
                            <ResultList items={result.improvements} empty="Great job! No major improvements needed." />
                        </div>

                        {result.formatAnalysis && (
                            <div className="ats-panel ats-panel--info ats-panel--wide ui-card">
                                <h3><span><Icon name="file" size={18} /></span> Format analysis</h3>
                                <p className="ats-panel-text">{result.formatAnalysis}</p>
                            </div>
                        )}

                        <div className="ats-panel ats-panel--accent ats-panel--wide ui-card">
                            <h3><span><Icon name="star" size={18} /></span> Recommendations</h3>
                            <ResultList items={result.recommendations} empty="Your resume looks great! Keep it updated." />
                        </div>
                    </div>

                    {result.analysis && (
                        <div className="ats-panel ats-panel--wide ui-card">
                            <h3><span><Icon name="edit" size={18} /></span> Detailed analysis</h3>
                            <div className="ats-panel-text ats-analysis">{result.analysis}</div>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default ATSScoreChecker;
