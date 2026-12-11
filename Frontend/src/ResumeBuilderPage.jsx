import React, { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import EditorControls from './components/EditorControls';
import ScaledPaper from './components/ScaledPaper';
import { ToastRegion } from './components/Toast';
import { useToast } from './components/useToast';
import { getTemplate } from './data/templates';
import { isHexColor } from './resume/theme';
import { generateLatexSource } from './utils/latex';
import { API_BASE_URL, authHeaders, clearDraft, handleSessionExpired, readDraft, saveDraft } from './utils/auth';
import './ResumeBuilder.css';

const LatexWorkspace = lazy(() => import('./components/LatexWorkspace'));

const ResumeBuilderPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const templateId = getTemplate(searchParams.get('template') || 'classic').id;
    const resumeId = searchParams.get('id');
    const accentParam = searchParams.get('accent');
    // Unsaved changes left behind when a session expired mid-edit (see handleSave).
    const [newResumeDraft] = useState(() => (resumeId ? null : readDraft(null)));

    const [resumeData, setResumeData] = useState(() => newResumeDraft?.resumeData || {
        name: '',
        headline: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        summary: '',
        education: '',
        experience: '',
        skills: '',
        projects: [],
        achievements: '',
        certifications: '',
        languages: '',
        latexSource: '',
        accentColor: isHexColor(accentParam) ? accentParam : '',
        template: templateId
    });

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [dirty, setDirty] = useState(Boolean(newResumeDraft));
    const [view, setView] = useState('edit');
    const [editorMode, setEditorMode] = useState('form');
    const { toasts, showToast } = useToast();

    // Wrap the setter so any edit from the form marks the resume as unsaved
    const updateResumeData = useCallback((updater) => {
        setResumeData(updater);
        setDirty(true);
    }, []);

    const fetchResume = useCallback(async (id) => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/api/resume/${id}`, {
                headers: authHeaders()
            });
            if (response.status === 401) {
                handleSessionExpired();
                return;
            }
            if (response.ok) {
                const data = await response.json();
                const draft = readDraft(id);
                setResumeData(draft ? draft.resumeData : { latexSource: '', accentColor: '', ...data });
                setDirty(Boolean(draft));
                if (draft) showToast('Restored unsaved changes from your last session');
            } else {
                showToast('Could not load this resume', 'error');
            }
        } catch (error) {
            console.error('Error fetching resume:', error);
            showToast('Could not load this resume', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        if (newResumeDraft) showToast('Restored unsaved changes from your last session');
    }, [newResumeDraft, showToast]);

    // Load existing resume if ID is provided
    useEffect(() => {
        if (resumeId) {
            fetchResume(resumeId);
        }
    }, [resumeId, fetchResume]);

    const handleTemplateChange = (nextId) => {
        const next = new URLSearchParams(searchParams);
        next.set('template', nextId);
        setSearchParams(next, { replace: true });
        if (resumeId) setDirty(true);
    };

    const handleEditorModeChange = (mode) => {
        if (mode === 'latex' && !resumeData.latexSource?.trim()) {
            updateResumeData((prev) => ({
                ...prev,
                latexSource: generateLatexSource(prev),
            }));
        }
        setEditorMode(mode);
        setView('edit');
    };

    const handleSave = async () => {
        if (!resumeData.name?.trim() || !resumeData.email?.trim()) {
            showToast('Add your name and email before saving', 'error');
            setView('edit');
            return;
        }

        setSaving(true);
        try {
            const url = resumeId
                ? `${API_BASE_URL}/api/resume/${resumeId}`
                : `${API_BASE_URL}/api/resume/save`;

            const method = resumeId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: authHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({ ...resumeData, template: templateId })
            });

            if (response.status === 401) {
                // Keep the edits so they come back after logging in again.
                saveDraft(resumeId, { resumeData: { ...resumeData, template: templateId } });
                handleSessionExpired();
                return;
            }
            if (response.ok) {
                const data = await response.json();
                clearDraft(resumeId);
                setDirty(false);
                showToast(resumeId ? 'Resume updated' : 'Resume saved');
                if (!resumeId && data.resumeId) {
                    navigate(`/editor?id=${data.resumeId}&template=${templateId}`);
                }
            } else {
                const data = await response.json().catch(() => ({}));
                showToast(data.details || data.message || 'Failed to save resume', 'error');
            }
        } catch (error) {
            console.error('Save error:', error);
            showToast('Failed to save resume', 'error');
        } finally {
            setSaving(false);
        }
    };

    // The browser's print engine makes a real text PDF (selectable, ATS-readable, with links
    // and proper page breaks) — unlike a canvas screenshot. The print stylesheet in
    // ResumeBuilder.css hides everything except the resume page.
    const handleDownloadPdf = async () => {
        setDownloading(true);
        try {
            await document.fonts?.ready;
            // Browsers use the page title as the suggested PDF file name.
            const previousTitle = document.title;
            document.title = `${resumeData.name?.trim() || 'Resume'} - Resume`;
            const restoreTitle = () => { document.title = previousTitle; };
            window.addEventListener('afterprint', restoreTitle, { once: true });
            showToast('Choose "Save as PDF" as the destination to download your resume');
            window.print();
        } catch (error) {
            console.error('Print error:', error);
            showToast('Could not open the print dialog', 'error');
        } finally {
            setDownloading(false);
        }
    };

    const status = loading
        ? { tone: 'idle', label: 'Loading…' }
        : saving
            ? { tone: 'idle', label: 'Saving…' }
            : dirty
                ? { tone: 'dirty', label: 'Unsaved changes' }
                : resumeId
                    ? { tone: 'saved', label: 'All changes saved' }
                    : { tone: 'idle', label: 'Not saved yet' };

    return (
        <div className={`ed ed--view-${view}`}>
            <EditorControls
                title={resumeData.name?.trim() || 'Untitled resume'}
                status={status}
                editorMode={editorMode}
                editorModeDisabled={loading}
                onEditorModeChange={handleEditorModeChange}
                templateId={templateId}
                onTemplateChange={handleTemplateChange}
                accentColor={resumeData.accentColor}
                onAccentChange={(accentColor) => updateResumeData((prev) => ({ ...prev, accentColor }))}
                onSave={handleSave}
                onDownload={handleDownloadPdf}
                saving={saving}
                downloading={downloading}
                view={view}
                onViewChange={setView}
            />

            <div className="ed-panes">
                {editorMode === 'latex' ? (
                    <Suspense fallback={<div className="ed-form-loading" role="status">Loading LaTeX editor…</div>}>
                        <LatexWorkspace
                            source={resumeData.latexSource || ''}
                            onSourceChange={(latexSource) => updateResumeData((prev) => ({ ...prev, latexSource }))}
                            resumeName={resumeData.name}
                        />
                    </Suspense>
                ) : (
                    <>
                        <div className="ed-form-pane">
                            {loading ? (
                                <div className="ed-form-loading">
                                    {[0, 1, 2, 3, 4].map((i) => (
                                        <div key={i} className="ui-skeleton" style={{ height: i === 0 ? 220 : 68 }} />
                                    ))}
                                </div>
                            ) : (
                                <ResumeForm
                                    resumeData={resumeData}
                                    setResumeData={updateResumeData}
                                    onSave={handleSave}
                                    saving={saving}
                                />
                            )}
                        </div>

                        <div className="ed-preview-pane" aria-label="Resume preview">
                            <div className="ed-preview-meta">
                                <span>
                                    <span className="ed-preview-dot" style={{ background: isHexColor(resumeData.accentColor) ? resumeData.accentColor : getTemplate(templateId).accent }} />
                                    {getTemplate(templateId).name}
                                </span>
                                <span>Live preview</span>
                            </div>
                            <ScaledPaper>
                                <ResumePreview
                                    resumeData={resumeData}
                                    templateId={templateId}
                                    accentColor={resumeData.accentColor}
                                />
                            </ScaledPaper>
                        </div>
                    </>
                )}
            </div>

            <ToastRegion toasts={toasts} />
        </div>
    );
};

export default ResumeBuilderPage;
