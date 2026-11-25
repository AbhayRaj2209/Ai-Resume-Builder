// src/components/templates/OverleafTemplate.jsx
import React from 'react';
import './OverleafTemplate.css';

const OverleafTemplate = ({ resumeData = {} }) => {
    const {
        name = 'Your Name',
        email = '',
        phone = '',
        linkedin = '',
        github = '',
        location = '',
        summary = '',
        experience = '',
        education = '',
        skills = '',
        projects = [],
        achievements = '',
        certifications = '',
        languages = '',
    } = resumeData;

    // Parse skills if it's a string
    const skillsArray = typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : (Array.isArray(skills) ? skills : []);
    const achievementsArray = typeof achievements === 'string' ? achievements.split('\n').map(s => s.trim()).filter(Boolean) : (Array.isArray(achievements) ? achievements : []);
    const projectsArray = Array.isArray(projects) ? projects : [];
    const contact = [email, phone, location, linkedin, github].filter(Boolean);

    return (
        <div className="overleaf-root">
            <header className="ov-header">
                <h1>{name}</h1>
                {contact.length > 0 && <p>{contact.join(' | ')}</p>}
            </header>

            <main className="ov-main">
                {summary && <section className="ov-block"><h2>Professional Summary</h2><p>{summary}</p></section>}
                {experience && (
                    <section className="ov-block">
                        <h2>Experience</h2>
                        <div className="section-text">
                            {experience.split('\n').filter(Boolean).map((line, idx) => <p key={idx}>{line}</p>)}
                        </div>
                    </section>
                )}
                {projectsArray.length > 0 && (
                    <section className="ov-block">
                        <h2>Projects</h2>
                        {projectsArray.map((project, index) => (
                            <article className="proj-item" key={`${project.title || 'project'}-${index}`}>
                                <div className="proj-head">
                                    <strong>{project.title || `Project ${index + 1}`}</strong>
                                    {(project.link || project.github) && (
                                        <a href={project.link || project.github} target="_blank" rel="noreferrer">Project link</a>
                                    )}
                                </div>
                                {project.description && <p className="proj-desc">{project.description}</p>}
                                {project.technologies && <p className="proj-tech">{project.technologies}</p>}
                            </article>
                        ))}
                    </section>
                )}
                {education && (
                    <section className="ov-block">
                        <h2>Education</h2>
                        <div className="section-text">
                            {education.split('\n').filter(Boolean).map((line, idx) => <p key={idx}>{line}</p>)}
                        </div>
                    </section>
                )}
                {skillsArray.length > 0 && <section className="ov-block"><h2>Technical Skills</h2><p>{skillsArray.join(', ')}</p></section>}
                {achievementsArray.length > 0 && (
                    <section className="ov-block">
                        <h2>Achievements</h2>
                        <ul>{achievementsArray.map((achievement, index) => <li key={index}>{achievement}</li>)}</ul>
                    </section>
                )}
                {certifications && <section className="ov-block"><h2>Certifications</h2><p>{certifications}</p></section>}
                {languages && <section className="ov-block"><h2>Languages</h2><p>{languages}</p></section>}
            </main>
        </div>
    );
};

export default OverleafTemplate;
