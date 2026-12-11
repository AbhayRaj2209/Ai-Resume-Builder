import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeResume, matchJobKeywords, parseResumeStructure } from '../services/atsScorer.js';

const strongResume = `Priya Sharma
Bengaluru, Karnataka | priya.sharma@gmail.com | +91 98765 43210 | linkedin.com/in/priyasharma | github.com/priyasharma
Summary
Full-stack engineer with 3 years of experience building React and Node.js products used by 200,000+ customers. Known for leadership on cross-functional launches and clear communication with stakeholders.
Experience
Software Engineer, Flipkart Jan 2022 – Present
• Built a React and TypeScript checkout flow that raised conversion by 18% for 2M monthly users
• Reduced API latency from 900ms to 250ms by adding Redis caching to Node.js services
• Led a team of 4 engineers to migrate 30 microservices to Docker and Kubernetes on AWS
• Automated CI/CD with GitHub Actions, cutting release time from 3 days to 4 hours
Software Engineer Intern, Razorpay Jun 2021 – Dec 2021
• Developed 12 REST API endpoints in Express and MongoDB serving 50,000 daily requests
• Wrote 140 Jest unit tests, raising coverage from 45% to 82%
• Presented a PostgreSQL indexing proposal to stakeholders that saved ₹4 lakhs per year
Projects
ResumeAI – Next.js, Python, FastAPI
• Designed an LLM resume reviewer used by 3,000 students in the first 2 months
• Optimized PDF parsing with pdf.js, lowering processing time by 60%
• Deployed on Vercel and GCP with 99.9% uptime across 6 months
Education
B.Tech in Computer Science, NIT Trichy 2017 – 2021 | CGPA 8.7/10
Skills
JavaScript, TypeScript, Python, Java, SQL, React, Next.js, Node.js, Express, FastAPI, MongoDB, PostgreSQL, Redis, Docker, Kubernetes, AWS, GCP, Git, Jest, Agile
Certifications
AWS Certified Developer – Associate (2023)
Achievements
Winner, Smart India Hackathon 2020 among 1,200 teams`;

const weakResume = `Rahul Kumar
rahulcool12345@gmail.com
Objective
I am a hard-working, passionate and self-motivated team player looking for a dynamic role where I can grow.
Experience
Intern at ABC Company
• Responsible for working on the website
• Worked on making the website better and fixing bugs
• Helped the team with testing the website
• Assisted with documentation of the website
Education
B.Tech, XYZ College
Skills
HTML, CSS, JavaScript`;

test('strong resume scores high and weak resume scores low', () => {
    const strong = analyzeResume(strongResume, { pages: 1, fileSizeBytes: 120000 });
    const weak = analyzeResume(weakResume, { pages: 1, fileSizeBytes: 80000 });

    assert.ok(strong.score >= 80, `strong resume scored ${strong.score}`);
    assert.ok(weak.score <= 50, `weak resume scored ${weak.score}`);
    assert.ok(strong.score - weak.score >= 30);
});

const averageResume = `Ankit Verma
ankit.verma@gmail.com | 9876543210 | linkedin.com/in/ankitverma
Experience
Web Developer Intern, TechSoft Solutions May 2023 – Jul 2023
• Developed pages for the company website using React and CSS
• Worked on the backend APIs using Node.js and Express
• Fixed bugs reported by the QA team and improved the website
• Created a dashboard for the admin team using React
Projects
Chat App
• Built a chat application using React, Node.js and Socket.io
• Implemented login using JWT and stored data in MongoDB
• Deployed the app on Render
Education
B.Tech in Computer Science, ABC Institute of Technology 2020 – 2024
Skills
JavaScript, React, Node.js, Express, MongoDB, HTML, CSS, Git`;

test('an ordinary resume without metrics lands in the middle, not the 90s', () => {
    const result = analyzeResume(averageResume, { pages: 1, fileSizeBytes: 90000 });
    assert.ok(result.score >= 45 && result.score <= 72, `average resume scored ${result.score}`);
});

test('returns Enhancv-style categories with checks', () => {
    const result = analyzeResume(weakResume, {});
    assert.deepEqual(result.categories.map((category) => category.key), ['content', 'format', 'sections', 'skills', 'style']);
    for (const category of result.categories) {
        assert.ok(category.score >= 0 && category.score <= 100);
        assert.ok(category.checks.length > 0);
    }
    assert.ok(result.issueCount > 0);
    assert.ok(result.improvements.some((item) => item.includes('Quantifying impact')));
    const style = result.categories.find((category) => category.key === 'style');
    assert.equal(style.checks.find((item) => item.key === 'buzzwords').passed, false);
    assert.equal(style.checks.find((item) => item.key === 'email').passed, false);
});

test('detects common phone formats', () => {
    for (const phone of ['+91 98765 43210', '(415) 555-0132', '9876543210', '+1-415-555-0132']) {
        const result = analyzeResume(`Name\n${phone}\nname@mail.com`, {});
        const contact = result.categories.find((category) => category.key === 'sections').checks.find((item) => item.key === 'contact');
        assert.ok(!contact.message.includes('phone'), `${phone} not detected`);
    }
});

test('detects headings and bullets only on their own lines', () => {
    const structure = parseResumeStructure(strongResume);
    assert.deepEqual(structure.sectionOrder, ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements']);
    assert.equal(structure.bullets.length, 10);
});

test('keyword-stuffed text without structure does not score well', () => {
    const stuffed = 'experience education skills projects summary email phone react node python aws docker developed built led improved '.repeat(20);
    const result = analyzeResume(stuffed, {});
    assert.ok(result.score < 50, `stuffed text scored ${result.score}`);
});

const findCheck = (result, key) => result.categories.flatMap((category) => category.checks).find((item) => item.key === key);

test('passed checks do not carry fix-it advice', () => {
    const result = analyzeResume(strongResume, { pages: 1, fileSizeBytes: 120000 });
    for (const item of result.strengths) {
        assert.ok(!/^✓ [^:]+: Missing:/.test(item), item);
        assert.ok(!item.includes('aim for 60%+'), item);
        assert.ok(!item.includes('List more role-relevant tools'), item);
    }
    const contact = analyzeResume(`Name\nname@mail.com | +91 98765 43210 | linkedin.com/in/name | github.com/name\nSkills\nReact`, {});
    const contactCheck = findCheck(contact, 'contact');
    assert.equal(contactCheck.passed, true);
    assert.match(contactCheck.message, /Optionally add: city/);
});

test('soft skills count when shown through action verbs', () => {
    const result = analyzeResume(`${averageResume}\n• Led a migration of 12 services\n• Mentored 2 interns\n• Presented the roadmap to clients`, {});
    const soft = findCheck(result, 'softSkills');
    assert.equal(soft.passed, true, soft.message);
    for (const skill of ['leadership', 'mentoring', 'communication']) assert.ok(soft.message.includes(skill), soft.message);

    const none = findCheck(analyzeResume(weakResume, {}), 'softSkills');
    assert.equal(none.score, 0);
});

test('matches job-description skills locally, treating spellings of a skill as one', () => {
    const match = matchJobKeywords(averageResume, 'Need a NodeJS and React.js developer with AWS, Kubernetes, GraphQL and MongoDB.');
    assert.deepEqual(match.matchedKeywords.sort(), ['mongodb', 'node.js', 'react']);
    assert.deepEqual(match.missingKeywords.sort(), ['aws', 'graphql', 'kubernetes']);
    assert.equal(match.score, 50);
    assert.equal(matchJobKeywords(averageResume, 'Friendly team, great snacks.'), null);
});

test('hard skill spellings are not double counted', () => {
    const hard = findCheck(analyzeResume('Skills\nNode.js, NodeJS, node, React, ReactJS, React.js', {}), 'hardSkills');
    assert.match(hard.message, /^2 hard skills found/);
});
