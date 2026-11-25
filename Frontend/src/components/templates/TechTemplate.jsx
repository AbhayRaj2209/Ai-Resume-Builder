import React from 'react';
import './TechTemplate.css';

const parseLines = (text) => {
    if (!text) return [];
    return text.split('\n').map(l => l.trim()).filter(Boolean);
};

const TechTemplate = ({ resumeData }) => {
    return (
        <div className="tech-resume">
            <div className="tech-header">
                <div className="tech-header-top">
                    <h1 className="tech-name">{resumeData.name || 'Your Name'}</h1>
                    {resumeData.degree && <p className="tech-role">{resumeData.degree}</p>}
                </div>
                <div className="tech-contact-bar">
                    {resumeData.email && <span>{resumeData.email}</span>}
                    {resumeData.phone && <span>{resumeData.phone}</span>}
                    {resumeData.location && <span>{resumeData.location}</span>}
                </div>
            </div>

            <div className="tech-main">
                {/* Left Column */}
                <aside className="tech-sidebar">
                    {/* Tech Skills */}
                    {resumeData.skills && (
                        <section className="tech-section">
                            <h2 className="tech-section-title">Technical Skills</h2>
                            <div className="tech-tag-cloud">
                                {resumeData.skills.split(',').map((skill, i) => (
                                    <span key={i} className="tech-tag">{skill.trim()}</span>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Links */}
                    <section className="tech-section">
                        <h2 className="tech-section-title">Links</h2>
                        {resumeData.github && <p><a href={resumeData.github} target="_blank" rel="noopener noreferrer">GitHub</a></p>}
                        {resumeData.linkedin && <p><a href={resumeData.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></p>}
                    </section>

                    {/* Languages */}
                    {resumeData.languages && (
                        <section className="tech-section">
                            <h2 className="tech-section-title">Languages</h2>
                            <p>{resumeData.languages}</p>
                        </section>
                    )}
                </aside>

                {/* Right Column */}
                <main className="tech-content">
                    {/* Summary */}
                    {resumeData.summary && (
                        <section className="tech-main-section">
                            <h2 className="tech-main-title">Summary</h2>
                            <p className="tech-text">{resumeData.summary}</p>
                        </section>
                    )}

                    {/* Experience */}
                    {resumeData.experience && (
                        <section className="tech-main-section">
                            <h2 className="tech-main-title">Experience</h2>
                            <div className="tech-list">
                                {resumeData.experience.split('\n').filter(Boolean).map((exp, i) => (
                                    <div key={i} className="tech-item">
                                        {exp}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Education */}
                    {resumeData.education && (
                        <section className="tech-main-section">
                            <h2 className="tech-main-title">Education</h2>
                            <div className="tech-list">
                                {resumeData.education.split('\n').filter(Boolean).map((edu, i) => (
                                    <div key={i} className="tech-item">
                                        {edu}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Projects */}
                    {resumeData.projects && (
                        <section className="tech-main-section">
                            <h2 className="tech-main-title">Projects</h2>
                            <div className="tech-list">
                                {Array.isArray(resumeData.projects) ? (
                                    resumeData.projects.map((proj, i) => (
                                        <div key={i} className="tech-project">
                                            <strong>{proj.title}</strong>
                                            {proj.github && <a href={proj.github} target="_blank" rel="noopener noreferrer" className="tech-github-link">Project link</a>}
                                            <div className="tech-project-desc">{proj.description}</div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="tech-item">{resumeData.projects}</div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Achievements */}
                    {resumeData.achievements && (
                        <section className="tech-main-section">
                            <h2 className="tech-main-title">Achievements</h2>
                            <ul className="tech-achievement-list">
                                {parseLines(resumeData.achievements).map((a, i) => (
                                    <li key={i}>{a}</li>
                                ))}
                            </ul>
                        </section>
                    )}
                </main>
            </div>

        </div>
    );
};

export default TechTemplate;
