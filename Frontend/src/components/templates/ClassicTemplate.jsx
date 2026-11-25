// src/components/templates/ClassicTemplate.jsx
import React from 'react';
import './ClassicTemplate.css';

const ResumeLines = ({ value }) => {
    const lines = String(value || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

    return (
        <div className="classic-lines">
            {lines.map((line, index) => {
                const bullet = line.match(/^[•*-]\s*(.*)$/);
                if (bullet) {
                    return (
                        <div className="classic-line classic-line--bullet" key={index}>
                            <span aria-hidden="true">•</span>
                            <span>{bullet[1]}</span>
                        </div>
                    );
                }

                const parts = line.split('|').map((part) => part.trim());
                if (parts.length > 1) {
                    return (
                        <div className="classic-line classic-line--entry" key={index}>
                            <strong>{parts.slice(0, -1).join(' | ')}</strong>
                            <span>{parts.at(-1)}</span>
                        </div>
                    );
                }

                return <p className="classic-line" key={index}>{line}</p>;
            })}
        </div>
    );
};

const Section = ({ title, children }) => (
    <section className="classic-section">
        <h2>{title}</h2>
        <div className="classic-rule" />
        {children}
    </section>
);

const ClassicTemplate = ({ resumeData = {} }) => {
    const contacts = [
        resumeData.email && { label: resumeData.email, href: `mailto:${resumeData.email}` },
        resumeData.phone && { label: resumeData.phone, href: `tel:${resumeData.phone}` },
        resumeData.location && { label: resumeData.location },
        resumeData.linkedin && { label: 'LinkedIn', href: resumeData.linkedin },
        resumeData.github && { label: 'GitHub', href: resumeData.github },
    ].filter(Boolean);
    const projects = Array.isArray(resumeData.projects) ? resumeData.projects : [];

    return (
        <div className="pro-resume">
            <header className="pro-header">
                <h1>{resumeData.name || 'Your Name'}</h1>
                {contacts.length > 0 && (
                    <div className="classic-contact">
                        {contacts.map((contact, index) => (
                            <React.Fragment key={contact.label}>
                                {index > 0 && <span aria-hidden="true"> | </span>}
                                {contact.href
                                    ? <a href={contact.href} target={contact.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{contact.label}</a>
                                    : <span>{contact.label}</span>}
                            </React.Fragment>
                        ))}
                    </div>
                )}
            </header>

            <main className="pro-main">
                {resumeData.summary && <Section title="Professional Summary"><p className="classic-copy">{resumeData.summary}</p></Section>}
                {resumeData.experience && <Section title="Experience"><ResumeLines value={resumeData.experience} /></Section>}
                {projects.length > 0 && (
                    <Section title="Projects">
                        {projects.map((project, index) => (
                            <article className="classic-project" key={`${project.title || 'project'}-${index}`}>
                                <div className="classic-line classic-line--entry">
                                    <strong>{project.title || `Project ${index + 1}`}</strong>
                                    {(project.link || project.github) && (
                                        <a href={project.link || project.github} target="_blank" rel="noreferrer">Project link</a>
                                    )}
                                </div>
                                {project.description && <p className="classic-copy">{project.description}</p>}
                                {project.technologies && <p className="classic-project-tech">{project.technologies}</p>}
                            </article>
                        ))}
                    </Section>
                )}
                {resumeData.education && <Section title="Education"><ResumeLines value={resumeData.education} /></Section>}
                {resumeData.skills && <Section title="Technical Skills"><ResumeLines value={resumeData.skills} /></Section>}
                {resumeData.achievements && <Section title="Achievements"><ResumeLines value={resumeData.achievements} /></Section>}
                {resumeData.certifications && <Section title="Certifications"><ResumeLines value={resumeData.certifications} /></Section>}
                {resumeData.languages && <Section title="Languages"><p className="classic-copy">{resumeData.languages}</p></Section>}
            </main>
        </div>
    );
};

export default ClassicTemplate;

