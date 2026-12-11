// src/components/templates/parts.jsx — building blocks shared by every resume template.
// Templates compose these and style the shared `rt-*` classes under their own root class.
import React from 'react';
import './base.css';

import { accentVars } from './theme';

/* ---------- root ---------- */

export const ResumeRoot = ({ id, theme, className = '', children }) => (
    <div
        className={`rt rt--${id} rt--${theme.density || 'normal'} ${className}`.trim()}
        style={accentVars(theme.accent)}
    >
        {children}
    </div>
);

/* ---------- contacts ---------- */

const ICON_PATHS = {
    email: 'M4 6h16v12H4z M4 7l8 6 8-6',
    phone: 'M6.6 3.5 9 3l1.6 4-2 1.3a11 11 0 0 0 5.1 5.1l1.3-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A15.5 15.5 0 0 1 5 5.5a2 2 0 0 1 1.6-2z',
    location: 'M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z M12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
    linkedin: 'M4 4h16v16H4z M8 10.5V16 M8 7.6v.1 M11.5 16v-5.5 M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16',
    github: 'M9 19c-4 1.3-4-2-5.5-2.5M14.5 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6A4.6 4.6 0 0 0 18 6.1 4.3 4.3 0 0 0 17.9 3s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.1 2.7 5.1 3 5.1 3A4.3 4.3 0 0 0 5 6.1a4.6 4.6 0 0 0-1.3 3.2c0 4.7 2.9 5.7 5.6 6a3 3 0 0 0-.8 2.3V21',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
};

// Stroke colour is set explicitly: html2canvas renders SVGs out of context, so currentColor would turn black.
export const ContactIcon = ({ type, color = '#111', size = 12 }) => (
    <svg className="rt-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICON_PATHS[type] || ICON_PATHS.link} />
    </svg>
);

export const Contacts = ({ items, iconColor, separator, className = '' }) => {
    if (!items.length) return null;
    return (
        <ul className={`rt-contacts ${className}`.trim()}>
            {items.map((item, index) => (
                <li key={item.type} className={`rt-contact rt-contact--${item.type}`}>
                    {separator && index > 0 && <span className="rt-sep" aria-hidden="true">{separator}</span>}
                    {iconColor && <ContactIcon type={item.type} color={iconColor} />}
                    {item.href
                        ? <a href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{item.label}</a>
                        : <span>{item.label}</span>}
                </li>
            ))}
        </ul>
    );
};

/* ---------- sections ---------- */

export const Section = ({ id, title, className = '', children }) => (
    <section className={`rt-section rt-section--${id} ${className}`.trim()}>
        <h2 className="rt-heading"><span>{title}</span></h2>
        <div className="rt-section-body">{children}</div>
    </section>
);

export const Bullets = ({ items }) =>
    items.length > 0 && (
        <ul className="rt-bullets">
            {items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
    );

export const Entries = ({ items }) =>
    items.map((entry, index) => {
        const sub = [entry.subtitle, ...entry.meta].filter(Boolean).join(' · ');
        return (
            <article className="rt-entry" key={index}>
                {(entry.title || sub || entry.date) && (
                    <header className="rt-entry-head">
                        <div className="rt-entry-heading">
                            {entry.title && <h3 className="rt-entry-title">{entry.title}</h3>}
                            {sub && <p className="rt-entry-sub">{sub}</p>}
                        </div>
                        {entry.date && <span className="rt-entry-date">{entry.date}</span>}
                    </header>
                )}
                <Bullets items={entry.bullets} />
            </article>
        );
    });

export const Projects = ({ items }) =>
    items.map((project, index) => (
        <article className="rt-entry rt-project" key={index}>
            <header className="rt-entry-head">
                <div className="rt-entry-heading">
                    <h3 className="rt-entry-title">{project.title}</h3>
                    {project.technologies.length > 0 && (
                        <p className="rt-entry-sub rt-project-tech">{project.technologies.join(', ')}</p>
                    )}
                </div>
                {project.link && (
                    <a className="rt-entry-date rt-project-link" href={project.link} target="_blank" rel="noreferrer">
                        {project.linkLabel}
                    </a>
                )}
            </header>
            {project.description && <p className="rt-text">{project.description}</p>}
            <Bullets items={project.bullets} />
        </article>
    ));

export const Tags = ({ items }) => (
    <ul className="rt-tags">
        {items.map((item, i) => <li className="rt-tag" key={i}>{item}</li>)}
    </ul>
);

/** variant: 'inline' (Label: a, b), 'tags' (chips under a label), 'list' (one per line) */
export const SkillGroups = ({ groups, variant = 'inline' }) => {
    if (variant === 'inline') {
        return groups.map((group, i) => (
            <p className="rt-skill-line" key={i}>
                {group.label && <strong>{group.label}: </strong>}
                {group.items.join(', ')}
            </p>
        ));
    }
    if (variant === 'list') {
        return (
            <ul className="rt-plain-list">
                {groups.flatMap((g) => g.items).map((item, i) => <li key={i}>{item}</li>)}
            </ul>
        );
    }
    return groups.map((group, i) => (
        <div className="rt-skill-group" key={i}>
            {group.label && <h3 className="rt-skill-label">{group.label}</h3>}
            <Tags items={group.items} />
        </div>
    ));
};
