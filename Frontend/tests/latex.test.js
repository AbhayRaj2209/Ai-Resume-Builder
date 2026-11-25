import assert from 'node:assert/strict';
import test from 'node:test';
import { generateLatexSource } from '../src/utils/latex.js';

test('generates a monochrome resume with structured sections and escaped content', () => {
    const source = generateLatexSource({
        name: 'Jane A&B',
        email: 'jane@example.com',
        experience: 'Acme & Co | Software Engineer | 2024–Present\n• Improved response time by 20%',
        education: 'Example University | B.S. Computer Science | 2020–2024',
        projects: [{
            title: 'Resume Builder',
            description: 'Built an editable resume editor.',
            technologies: 'React, LaTeX',
            link: 'https://example.com/project',
        }],
        skills: 'Languages: JavaScript, Python',
    });

    assert.match(source, /Jane A\\&B/);
    assert.match(source, /\\resumeentry\{Acme \\& Co \| Software Engineer\}\{2024–Present\}/);
    assert.match(source, /\\begin\{itemize\}[\s\S]*\\item Improved response time by 20\\%[\s\S]*\\end\{itemize\}/);
    assert.match(source, /\\resumesection\{Projects\}/);
    assert.match(source, /\\resumesection\{Education\}/);
    assert.doesNotMatch(source, /definecolor|includegraphics|logo/i);
});

test('omits empty optional sections from the compiled resume', () => {
    const source = generateLatexSource({ name: 'Jane Doe', email: 'jane@example.com' });

    assert.match(source, /\\begin\{document\}/);
    assert.match(source, /\\end\{document\}/);
    assert.doesNotMatch(source, /Professional Summary|Experience|Projects|Education/);
});
