import assert from 'node:assert/strict';
import test from 'node:test';
import {
    buildResumeModel,
    parseEntries,
    parseSkillGroups,
    normalizeProjects,
} from '../src/utils/resumeModel.js';

test('parses pipe-separated entries with bullets and finds the date column', () => {
    const entries = parseEntries('Acme Corp | Software Engineer | Jan 2022 – Present\n• Shipped search\n- Cut latency 30%\n\nBeta Inc | Intern | 2021');
    assert.equal(entries.length, 2);
    assert.deepEqual(entries[0], {
        title: 'Acme Corp',
        subtitle: 'Software Engineer',
        meta: [],
        date: 'Jan 2022 – Present',
        bullets: ['Shipped search', 'Cut latency 30%'],
    });
    assert.equal(entries[1].date, '2021');
});

test('keeps extra education columns as meta and splits trailing dates from plain lines', () => {
    const [uni, school] = parseEntries('Example University | B.S. Computer Science | GPA 3.8 | 2020 – 2024\nCity High School, 2018-2020');
    assert.equal(uni.subtitle, 'B.S. Computer Science');
    assert.deepEqual(uni.meta, ['GPA 3.8']);
    assert.equal(uni.date, '2020 – 2024');
    assert.equal(school.title, 'City High School');
    assert.equal(school.date, '2018-2020');
});

test('treats sentence-like plain lines as descriptions of the current entry', () => {
    const [entry] = parseEntries('Acme | Engineer | 2023\nLed the migration of the billing platform to a new event-driven architecture.');
    assert.equal(entry.bullets.length, 1);
});

test('groups labelled skills and falls back to a single unlabelled group', () => {
    assert.deepEqual(parseSkillGroups('Languages: Python, Go\nTools: Git; Docker'), [
        { label: 'Languages', items: ['Python', 'Go'] },
        { label: 'Tools', items: ['Git', 'Docker'] },
    ]);
    assert.deepEqual(parseSkillGroups('React, Node.js'), [{ label: '', items: ['React', 'Node.js'] }]);
});

test('normalises projects, links and contacts', () => {
    const [project] = normalizeProjects([{ title: 'App', description: '• One\n• Two', technologies: 'React, Vite', link: 'github.com/me/app' }]);
    assert.deepEqual(project.bullets, ['One', 'Two']);
    assert.deepEqual(project.technologies, ['React', 'Vite']);
    assert.equal(project.link, 'https://github.com/me/app');

    const model = buildResumeModel({ name: 'jane doe', linkedin: 'https://www.linkedin.com/in/jane/' });
    assert.equal(model.initials, 'JD');
    assert.equal(model.contacts[0].label, 'linkedin.com/in/jane');
    assert.equal(model.experience.length, 0);
});
