import React, { useCallback, useEffect, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import { SiglumCompiler, resolveRuntime } from '@siglum/engine';
import compilerWorkerUrl from '@siglum/engine/worker?url';
import './LatexWorkspace.css';

const latexLanguage = StreamLanguage.define(stex);

const LatexWorkspace = ({ source, onSourceChange, resumeName }) => {
    const compilerRef = useRef(null);
    const sourceRef = useRef(source);
    const mountedRef = useRef(false);
    const compilingRef = useRef(false);
    const compileAgainRef = useRef(false);
    const compileTimerRef = useRef(null);
    const pdfUrlRef = useRef('');
    const [compilerReady, setCompilerReady] = useState(false);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [loadError, setLoadError] = useState('');
    const [progress, setProgress] = useState('Preparing the LaTeX compiler…');
    const [compileState, setCompileState] = useState('pending');
    const [compileError, setCompileError] = useState('');
    const [pdfUrl, setPdfUrl] = useState('');
    const [pdfSource, setPdfSource] = useState('');

    sourceRef.current = source;

    useEffect(() => {
        mountedRef.current = true;
        let disposed = false;
        let compiler;

        const initialize = async () => {
            setCompilerReady(false);
            setLoadError('');
            setProgress('Preparing the LaTeX compiler…');
            try {
                const runtime = await resolveRuntime();
                if (disposed) return;
                compiler = new SiglumCompiler({
                    ...runtime,
                    workerUrl: compilerWorkerUrl,
                    maxRetries: 3,
                    onProgress: (stage, detail) => {
                        if (!disposed) setProgress(detail || stage);
                    },
                });
                compilerRef.current = compiler;
                await compiler.init();
                if (disposed) return;
                setCompilerReady(true);
            } catch (error) {
                if (!disposed) {
                    setLoadError(error instanceof Error ? error.message : 'Could not load the LaTeX compiler.');
                }
            }
        };

        initialize();

        return () => {
            disposed = true;
            mountedRef.current = false;
            compiler?.unload();
            if (compilerRef.current === compiler) compilerRef.current = null;
        };
    }, [loadAttempt]);

    const compile = useCallback(async () => {
        const compiler = compilerRef.current;
        if (!compiler || !compilerReady) return;
        if (compileTimerRef.current) {
            window.clearTimeout(compileTimerRef.current);
            compileTimerRef.current = null;
        }
        if (compilingRef.current) {
            compileAgainRef.current = true;
            return;
        }

        compilingRef.current = true;
        do {
            compileAgainRef.current = false;
            const sourceToCompile = sourceRef.current;
            if (mountedRef.current) {
                setCompileState('compiling');
                setCompileError('');
            }

            try {
                const result = await compiler.compile(sourceToCompile, { engine: 'pdflatex' });
                if (!mountedRef.current) return;

                if (sourceToCompile === sourceRef.current) {
                    if (result.success) {
                        const nextUrl = URL.createObjectURL(new Blob([result.pdf], { type: 'application/pdf' }));
                        if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
                        pdfUrlRef.current = nextUrl;
                        setPdfUrl(nextUrl);
                        setPdfSource(sourceToCompile);
                        setCompileState('success');
                    } else {
                        setCompileError((result.error || result.log || 'Compilation failed.').slice(0, 5000));
                        setCompileState('error');
                    }
                }
            } catch (error) {
                if (!mountedRef.current) return;
                if (sourceToCompile === sourceRef.current) {
                    setCompileError(error instanceof Error ? error.message : 'Compilation failed.');
                    setCompileState('error');
                }
            } finally {
                if (mountedRef.current) compiler.clearBundleMemoryCache();
            }
        } while (compileAgainRef.current && mountedRef.current);

        compilingRef.current = false;
    }, [compilerReady]);

    useEffect(() => {
        if (!compilerReady) return undefined;
        setCompileState('pending');
        compileTimerRef.current = window.setTimeout(() => {
            compileTimerRef.current = null;
            compile();
        }, 900);
        return () => {
            if (compileTimerRef.current) window.clearTimeout(compileTimerRef.current);
            compileTimerRef.current = null;
        };
    }, [source, compilerReady, compile]);

    useEffect(() => () => {
        if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
    }, []);

    const downloadSource = () => {
        const blob = new Blob([source], { type: 'application/x-tex;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'resume.tex';
        anchor.click();
        URL.revokeObjectURL(url);
    };

    const filename = (resumeName || 'resume')
        .trim()
        .replace(/[<>:"/\\|?*]/g, '-')
        .replace(/\s+/g, '-') || 'resume';
    const previewIsStale = Boolean(pdfUrl && pdfSource !== source);

    return (
        <div className="latex-workspace">
            <section className="latex-editor-pane" aria-label="LaTeX source editor">
                <header className="latex-pane-header">
                    <div>
                        <strong>LaTeX source</strong>
                        <span>Starter source comes from Form mode; later edits in either mode are independent.</span>
                    </div>
                    <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={downloadSource}>
                        Download .tex
                    </button>
                </header>
                <div className="latex-editor">
                    <CodeMirror
                        value={source}
                        height="100%"
                        extensions={[latexLanguage]}
                        basicSetup={{ lineNumbers: true, foldGutter: true, bracketMatching: true }}
                        onChange={onSourceChange}
                        aria-label="LaTeX resume source"
                    />
                </div>
                <div className="latex-editor-footer">
                    <div className="latex-compiler-status" role="status" aria-live="polite">
                        {loadError
                            ? 'Compiler unavailable'
                            : compileState === 'compiling'
                                ? 'Compiling…'
                                : compileState === 'success'
                                    ? 'PDF is up to date'
                                    : compileState === 'error'
                                        ? 'Compilation failed'
                                        : compilerReady
                                            ? 'Compiling after edits…'
                                            : progress}
                    </div>
                    <button
                        type="button"
                        className="ui-btn ui-btn--primary ui-btn--sm"
                        onClick={compile}
                        disabled={!compilerReady || compileState === 'compiling'}
                    >
                        {compileState === 'compiling' ? 'Compiling…' : 'Compile'}
                    </button>
                </div>
                {compileError && (
                    <pre className="latex-compile-error" role="alert">{compileError}</pre>
                )}
                {loadError && (
                    <div className="latex-load-error" role="alert">
                        <p>{loadError}</p>
                        <button
                            type="button"
                            className="ui-btn ui-btn--secondary ui-btn--sm"
                            onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                        >
                            Retry compiler
                        </button>
                    </div>
                )}
            </section>

            <section className="latex-preview-pane" aria-label="Compiled PDF preview">
                <header className="latex-pane-header">
                    <div>
                        <strong>PDF preview</strong>
                        <span>
                            {previewIsStale
                                ? 'Showing the last successful compile.'
                                : pdfUrl
                                    ? 'Compiled resume'
                                    : 'The compiled PDF appears here.'}
                        </span>
                    </div>
                    {pdfUrl && (
                        <a className="ui-btn ui-btn--secondary ui-btn--sm" href={pdfUrl} download={`${filename}.pdf`}>
                            Download PDF
                        </a>
                    )}
                </header>
                {pdfUrl ? (
                    <iframe title="Compiled resume PDF" src={pdfUrl} />
                ) : (
                    <div className="latex-preview-empty">
                        <p>{loadError ? 'The compiler could not be loaded.' : 'Waiting for the first successful compile…'}</p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default LatexWorkspace;
