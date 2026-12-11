import test from 'node:test';
import assert from 'node:assert/strict';
import { extractPageText } from '../controllers/atsController.js';

// Minimal pdf.js text item: font size 10 at (x, y).
const item = (str, x, y, width = str.length * 5, hasEOL = false) => ({ str, transform: [10, 0, 0, 10, x, y], width, hasEOL });

test('joins words on a line and breaks on new lines', () => {
    const text = extractPageText([
        item('Built', 0, 100), item('a', 27, 100), item('thing', 34, 100, 25, true),
        item('Next line', 0, 88),
    ]);
    assert.equal(text, 'Built a thing\nNext line');
});

test('splits a line at a wide column gap (margin labels, right-aligned dates)', () => {
    const text = extractPageText([
        item('EXPERIENCE', 0, 100, 50),
        item('Senior Engineer', 150, 100, 75),
        // Chrome emits one whitespace item spanning the gap before right-aligned dates.
        item(' ', 225, 100, 300),
        item('Jan 2020 – Present', 470, 100, 90),
    ]);
    assert.equal(text, 'EXPERIENCE\nSenior Engineer\nJan 2020 – Present');
});

test('keeps ordinary word gaps and separators on one line', () => {
    const text = extractPageText([
        item('a@b.co', 0, 100, 30), item(' ', 30, 100, 17), item('|', 47, 100, 3), item(' ', 50, 100, 17), item('+91 98765 43210', 67, 100, 70),
    ]);
    assert.equal(text, 'a@b.co | +91 98765 43210');
});
