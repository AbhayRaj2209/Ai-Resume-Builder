// src/resume/blocks.jsx — markup shared by every template. Templates arrange these
// blocks and style them through their own root class; they don't parse data themselves.
import React from 'react';

const SECTION_TITLES = {
    summary: 'Summary',
    experience: 'Experience',
    education: 'Education',
    projects: 'Projects',
    skills: 'Skills',
    achievements: 'Achievements',
    certifications: 'Certifications',
    languages: 'Languages',
};

const ICON_PATHS = {
    email: 'M4 6h16v12H4z M4 7l8 6 8-6',
    phone: 'M7 3h3l1.5 5-2 1.5a11 11 0 0 0 5 5l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 5 5a2 2 0 0 1 2-2z',
    location: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    linkedin: 'M4 4h16v16H4z M8 10v6 M8 7.5v.5 M12 16v-6 M12 12.5a2.5 2.5 0 0 1 5 0V16',
    github: 'M9 19c-4 1.3-4-2-6-2.5 M15 21v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.4 0C6.1 1.4 5 1.7 5 1.7a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.5 8.7c0 5 3 6.2 6 6.5a3 3 0 0 0-.9 2.3V21',
};

export const ContactIcon = ({ kind }) => (
    <svg className="rs-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICON_PATHS[kind]} />
    </svg>
);

const ContactValue = ({ contact }) => (contact.href
    ? <a href={contact.href} target={contact.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{contact.label}</a>
    : <span>{contact.label}</span>);

// variant: 'inline' (one line with separators) or 'stack' (one per line with icons)
export const Contacts = ({ contacts, variant = 'inline', icons = false, separator = '|' }) => {
    if (!contacts.length) return null;
    if (variant === 'stack') {
        return (
            <ul className="rs-contacts rs-contacts--stack">
                {contacts.map((contact) => (
                    <li key={contact.kind}>
                        {icons && <ContactIcon kind={contact.kind} />}
                        <ContactValue contact={contact} />
                    </li>
                ))}
            </ul>
        );
    }
    return (
        <p className="rs-contacts rs-contacts--inline">
            {contacts.map((contact, index) => (
                <React.Fragment key={contact.kind}>
                    {index > 0 && <span className="rs-sep" aria-hidden="true">{separator}</span>}
                    <span className="rs-contact">
                        {icons && <ContactIcon kind={contact.kind} />}
                        <ContactValue contact={contact} />
                    </span>
                </React.Fragment>
            ))}
        </p>
    );
};

export const Bullets = ({ items }) => (items.length ? (
    <ul className="rs-bullets">
        {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
) : null);

// variant: 'standard' (role, org below, dates right), 'stacked' (org + dates, then role + meta,
// the LaTeX CV convention) or 'gutter' (dates in their own column before the entry).
export const Entry = ({ entry, variant = 'standard' }) => {
    const title = entry.role || entry.org;
    const org = entry.role ? entry.org : '';
    const meta = entry.meta.join(' · ');

    if (variant === 'stacked') {
        return (
            <article className="rs-entry rs-entry--stacked">
                <div className="rs-entry-row">
                    <h3 className="rs-entry-title">{entry.org || entry.role}</h3>
                    {entry.dates && <span className="rs-entry-dates">{entry.dates}</span>}
                </div>
                {(entry.org && entry.role) || meta ? (
                    <div className="rs-entry-row rs-entry-row--sub">
                        <span className="rs-entry-org">{entry.org ? entry.role : ''}</span>
                        {meta && <span className="rs-entry-meta">{meta}</span>}
                    </div>
                ) : null}
                <Bullets items={entry.bullets} />
            </article>
        );
    }

    const body = (
        <>
            <div className="rs-entry-row">
                <h3 className="rs-entry-title">{title}</h3>
                {variant === 'standard' && entry.dates && <span className="rs-entry-dates">{entry.dates}</span>}
            </div>
            {(org || meta) && (
                <p className="rs-entry-org">
                    {org}
                    {org && meta && <span className="rs-sep" aria-hidden="true">·</span>}
                    {meta && <span className="rs-entry-meta">{meta}</span>}
                </p>
            )}
            <Bullets items={entry.bullets} />
        </>
    );

    if (variant === 'gutter') {
        return (
            <article className="rs-entry rs-entry--gutter">
                <span className="rs-entry-dates">{entry.dates}</span>
                <div className="rs-entry-body">{body}</div>
            </article>
        );
    }
    return <article className="rs-entry">{body}</article>;
};

export const Project = ({ project }) => (
    <article className="rs-entry rs-project">
        <div className="rs-entry-row">
            <h3 className="rs-entry-title">{project.title}</h3>
            {project.link && (
                <a className="rs-entry-dates rs-project-link" href={project.link.href} target="_blank" rel="noreferrer">
                    {project.link.label}
                </a>
            )}
        </div>
        {project.technologies.length > 0 && <p className="rs-entry-org rs-project-tech">{project.technologies.join(' · ')}</p>}
        {project.description && <p className="rs-text">{project.description}</p>}
        <Bullets items={project.bullets} />
    </article>
);

// variant: 'rows' ("Label: a, b"), 'chips' (tag pills) or 'inline' (a single comma list)
export const Skills = ({ groups, variant = 'rows' }) => {
    if (variant === 'inline') {
        return <p className="rs-text rs-skills-inline">{groups.flatMap((group) => group.items).join(', ')}</p>;
    }
    if (variant === 'chips') {
        return (
            <div className="rs-skill-groups">
                {groups.map((group, index) => (
                    <div className="rs-skill-group" key={index}>
                        {group.label && <h3 className="rs-skill-label">{group.label}</h3>}
                        <ul className="rs-chips">
                            {group.items.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                ))}
            </div>
        );
    }
    return (
        <ul className="rs-skill-rows">
            {groups.map((group, index) => (
                <li key={index}>
                    {group.label && <strong className="rs-skill-label">{group.label}: </strong>}
                    {group.items.join(', ')}
                </li>
            ))}
        </ul>
    );
};

export const Section = ({ id, title, children }) => (
    <section className={`rs-section rs-section--${id}`}>
        <h2 className="rs-heading"><span>{title}</span></h2>
        <div className="rs-section-body">{children}</div>
    </section>
);

const hasSection = (resume, id) => (id === 'summary' ? Boolean(resume.summary) : resume[id].length > 0);

const sectionBody = (resume, id, options) => {
    switch (id) {
        case 'summary':
            return <p className="rs-text rs-summary">{resume.summary}</p>;
        case 'experience':
        case 'education':
            return resume[id].map((entry, index) => <Entry key={index} entry={entry} variant={options.entryVariant} />);
        case 'projects':
            return resume.projects.map((project, index) => <Project key={index} project={project} />);
        case 'skills':
            return <Skills groups={resume.skills} variant={options.skillsVariant} />;
        case 'languages':
            return <p className="rs-text">{resume.languages.join(' · ')}</p>;
        default:
            return <ul className="rs-list">{resume[id].map((item, index) => <li key={index}>{item}</li>)}</ul>;
    }
};

// Renders the listed sections in order, skipping empty ones.
export const Sections = ({ resume, order, titles = {}, entryVariant = 'standard', skillsVariant = 'rows' }) => order
    .filter((id) => hasSection(resume, id))
    .map((id) => (
        <Section key={id} id={id} title={titles[id] || SECTION_TITLES[id]}>
            {sectionBody(resume, id, { entryVariant, skillsVariant })}
        </Section>
    ));
