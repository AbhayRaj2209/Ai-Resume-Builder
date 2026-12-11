import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { buildContacts, normalizeResume, parseEntries, parseSkills } from '../src/resume/model.js';
import { themeVars } from '../src/resume/theme.js';
import { templates } from '../src/data/templates.js';

test('parses "Company | Role | Dates" blocks with their bullets', () => {
    const entries = parseEntries([
        'Acme Corp | Software Engineer | Remote | Jan 2022 – Present',
        '• Built the billing service',
        '- Cut costs by 20%',
        'Beta Inc | Intern | 2021',
        '* Wrote tests',
    ].join('\n'));

    assert.equal(entries.length, 2);
    assert.deepEqual(entries[0], {
        org: 'Acme Corp',
        role: 'Software Engineer',
        dates: 'Jan 2022 – Present',
        meta: ['Remote'],
        bullets: ['Built the billing service', 'Cut costs by 20%'],
    });
    assert.equal(entries[1].dates, '2021');
    assert.deepEqual(entries[1].bullets, ['Wrote tests']);
});

test('handles entries typed without pipes or bullet glyphs', () => {
    const entries = parseEntries([
        'Google',
        'Software Engineer',
        'Designed and shipped a search ranking experiment used by millions of people',
    ].join('\n'));
    assert.equal(entries.length, 1);
    assert.equal(entries[0].org, 'Google');
    assert.equal(entries[0].role, 'Software Engineer');
    assert.equal(entries[0].bullets.length, 1);

    assert.deepEqual(parseEntries('• Orphan bullet')[0].bullets, ['Orphan bullet']);
    assert.deepEqual(parseEntries(''), []);
});

test('does not mistake a non-date last part for dates', () => {
    const [entry] = parseEntries('MIT | B.S. Computer Science | GPA 3.9');
    assert.equal(entry.dates, '');
    assert.deepEqual(entry.meta, ['GPA 3.9']);
});

test('parses labelled and unlabelled skill lines', () => {
    assert.deepEqual(parseSkills('Languages: Python, Java\nFrameworks: React; Vue\nGit, Docker'), [
        { label: 'Languages', items: ['Python', 'Java'] },
        { label: 'Frameworks', items: ['React', 'Vue'] },
        { label: '', items: ['Git', 'Docker'] },
    ]);
});

test('builds contacts with readable link labels and absolute hrefs', () => {
    const contacts = buildContacts({
        email: 'a@b.co',
        phone: '+91 98765-43210',
        linkedin: 'https://www.linkedin.com/in/jane/',
        github: 'github.com/jane',
    });
    assert.deepEqual(contacts.map((c) => c.kind), ['email', 'phone', 'linkedin', 'github']);
    assert.equal(contacts[1].href, 'tel:+919876543210');
    assert.equal(contacts[2].label, 'linkedin.com/in/jane');
    assert.equal(contacts[3].href, 'https://github.com/jane');
});

test('normalizes projects, including the legacy github field', () => {
    const resume = normalizeResume({
        projects: [
            { title: 'One', description: 'Single line.', technologies: 'React, Node', github: 'github.com/x/one' },
            { title: 'Two', description: '• First\n• Second' },
            { title: '', description: '' },
        ],
    });
    assert.equal(resume.projects.length, 2);
    assert.equal(resume.projects[0].description, 'Single line.');
    assert.deepEqual(resume.projects[0].technologies, ['React', 'Node']);
    assert.equal(resume.projects[0].link.href, 'https://github.com/x/one');
    assert.deepEqual(resume.projects[1].bullets, ['First', 'Second']);
});

test('theme picks readable text on light and dark accents', () => {
    assert.equal(themeVars('#1e3a8a')['--rs-on-accent'], '#ffffff');
    assert.equal(themeVars('#fde047')['--rs-on-accent'], '#111111');
    assert.equal(themeVars('not-a-colour')['--rs-accent'], '#1f2937');
    assert.match(themeVars('#2563eb')['--rs-accent-soft'], /^#[0-9a-f]{6}$/);
});

test('template letter-spacing stays readable in PDFs', () => {
    // Above ~0.08em, printed PDFs split words into letters ("E X P E R I E N C E") for ATS parsers.
    const dir = new URL('../src/components/templates/', import.meta.url);
    for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.css'))) {
        for (const [, value] of fs.readFileSync(new URL(file, dir), 'utf8').matchAll(/letter-spacing:\s*(-?[\d.]+)em/g)) {
            assert.ok(Number(value) <= 0.06, `${file}: letter-spacing ${value}em is above 0.06em`);
        }
    }
});

test('every catalog template has a unique id and a valid accent', () => {
    const ids = templates.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const template of templates) assert.match(template.accent, /^#[0-9a-f]{6}$/i);
});
