// services/atsScorer.js
// Enhancv-style ATS readiness scoring. Each check yields a graded 0..1 result
// instead of a pass/fail keyword hit, so ordinary resumes land in the 50-75
// range and only well-written ones reach 85+.

const BULLET_GLYPHS = /^\s*[•●▪■◦○∙·‣⁃►▶➢➤✓✔\-–—*>]\s*/;

const SECTION_HEADINGS = {
    summary: ['summary', 'professional summary', 'profile', 'professional profile', 'objective', 'career objective', 'about me', 'about', 'executive profile', 'executive summary', 'career summary'],
    experience: ['experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history', 'internships', 'internship', 'internship experience', 'relevant experience'],
    education: ['education', 'academic background', 'academics', 'education and training', 'academic qualifications', 'qualifications'],
    skills: ['skills', 'technical skills', 'core competencies', 'competencies', 'key skills', 'technologies', 'tech stack', 'skills and tools', 'skills & tools', 'areas of expertise', 'skills & interests', 'skills and interests'],
    projects: ['projects', 'personal projects', 'academic projects', 'selected projects', 'key projects', 'project experience', 'projects & research'],
    certifications: ['certifications', 'certificates', 'licenses', 'licenses & certifications', 'licenses and certifications', 'courses', 'training'],
    achievements: ['achievements', 'awards', 'honors', 'honours', 'awards & achievements', 'accomplishments', 'awards and honors', 'honours & awards', 'honors & awards', 'key achievements', 'extracurricular activities', 'activities', 'leadership', 'volunteering', 'volunteer experience', 'positions of responsibility']
};

const STRONG_VERBS = new Set(`accelerated accomplished achieved acquired adapted administered advised analyzed architected arranged assembled assessed audited authored automated balanced boosted budgeted built calculated captured championed clarified coached collaborated compiled completed composed computed conceived conceptualized conducted configured consolidated constructed consulted contributed converted coordinated created cultivated customized cut debugged decreased defined delegated delivered demonstrated deployed designed detected developed devised diagnosed directed discovered drafted drove earned edited educated eliminated enabled engineered enhanced established evaluated executed expanded expedited facilitated finalized forecasted formulated founded generated grew guided handled headed identified implemented improved increased influenced initiated innovated inspected installed instituted integrated interviewed introduced invented investigated launched led leveraged maintained managed mapped marketed maximized measured mentored merged migrated minimized modeled modernized monitored motivated navigated negotiated optimized orchestrated organized originated outperformed overhauled oversaw partnered performed persuaded piloted pioneered planned prepared presented prioritized produced programmed promoted proposed prototyped published raised ran rebuilt recommended reconciled recruited redesigned reduced refactored refined regulated remodeled reorganized repaired replaced reported represented researched resolved restored restructured revamped reviewed revitalized saved scaled scheduled secured selected served shaped simplified solved spearheaded standardized steered streamlined strengthened structured supervised surpassed synthesized tested tracked trained transformed translated troubleshot tuned unified upgraded utilized validated visualized won wrote`.split(/\s+/));

const WEAK_OPENERS = [
    'responsible for', 'responsibilities included', 'duties included', 'worked on', 'worked with',
    'helped', 'helped with', 'assisted', 'assisted with', 'involved in', 'participated in',
    'tasked with', 'in charge of', 'was part of', 'part of', 'did', 'handled', 'tried'
];

const BUZZWORDS = [
    'hard-working', 'hardworking', 'hard working', 'team player', 'go-getter', 'go getter', 'synergy',
    'results-driven', 'results driven', 'result-oriented', 'result oriented', 'detail-oriented', 'detail oriented',
    'self-motivated', 'self motivated', 'think outside the box', 'out of the box', 'passionate', 'dynamic',
    'motivated individual', 'quick learner', 'fast learner', 'best of breed', 'proactive', 'go-to person',
    'value add', 'self-starter', 'self starter', 'highly motivated', 'enthusiastic', 'dedicated', 'guru', 'ninja', 'rockstar'
];

const SOFT_SKILLS = [
    'communication', 'leadership', 'teamwork', 'collaboration', 'problem solving', 'problem-solving',
    'critical thinking', 'time management', 'adaptability', 'mentoring', 'negotiation',
    'public speaking', 'presentation', 'stakeholder', 'cross-functional', 'decision making', 'ownership',
    'creativity', 'conflict resolution', 'project management', 'organizational', 'analytical'
];

// Soft skills shown through action rather than named outright ("Led a team" -> leadership).
const SOFT_SKILL_EVIDENCE = {
    leadership: ['led', 'managed', 'supervised', 'spearheaded', 'headed', 'directed', 'oversaw', 'championed'],
    mentoring: ['mentored', 'coached', 'trained', 'onboarded'],
    communication: ['presented', 'authored', 'documented', 'demonstrated to'],
    collaboration: ['collaborated', 'partnered', 'coordinated'],
    negotiation: ['negotiated', 'persuaded']
};

const HARD_SKILLS = [
    // languages
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'matlab', 'dart', 'bash', 'sql',
    // web
    'react', 'react.js', 'reactjs', 'next.js', 'nextjs', 'angular', 'vue', 'vue.js', 'svelte', 'redux', 'html', 'html5', 'css', 'css3', 'sass', 'tailwind', 'tailwind css', 'bootstrap', 'jquery', 'webpack', 'vite',
    'node', 'node.js', 'nodejs', 'express', 'express.js', 'django', 'flask', 'fastapi', 'spring', 'spring boot', 'nest.js', 'nestjs', '.net', 'asp.net', 'laravel', 'rails', 'graphql', 'rest api', 'restful', 'microservices', 'websocket', 'socket.io',
    // data
    'mongodb', 'mysql', 'postgresql', 'postgres', 'sqlite', 'redis', 'firebase', 'dynamodb', 'oracle', 'cassandra', 'elasticsearch', 'supabase', 'prisma', 'mongoose',
    'pandas', 'numpy', 'scikit-learn', 'sklearn', 'tensorflow', 'pytorch', 'keras', 'opencv', 'nlp', 'machine learning', 'deep learning', 'computer vision', 'llm', 'langchain', 'spark', 'hadoop', 'tableau', 'power bi', 'excel', 'data analysis', 'data visualization', 'statistics', 'etl', 'airflow',
    // cloud & devops
    'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'terraform', 'ansible', 'jenkins', 'ci/cd', 'github actions', 'linux', 'nginx', 'vercel', 'netlify', 'heroku',
    // tools & practice
    'git', 'github', 'gitlab', 'jira', 'figma', 'postman', 'agile', 'scrum', 'unit testing', 'jest', 'mocha', 'cypress', 'selenium', 'junit', 'pytest', 'oop', 'data structures', 'algorithms', 'system design', 'dsa',
    // non-tech
    'salesforce', 'sap', 'seo', 'google analytics', 'crm', 'quickbooks', 'tally', 'accounting', 'financial modeling', 'budgeting', 'autocad', 'solidworks', 'photoshop', 'illustrator', 'canva', 'copywriting', 'content marketing', 'digital marketing', 'market research', 'recruiting', 'payroll', 'six sigma'
];

// Spellings of the same skill, mapped to one display name so "Node.js" and "nodejs" count once.
const SKILL_ALIASES = {
    'react.js': 'react', reactjs: 'react', node: 'node.js', nodejs: 'node.js', nextjs: 'next.js',
    'vue.js': 'vue', 'express.js': 'express', nestjs: 'nest.js', postgres: 'postgresql', sklearn: 'scikit-learn',
    html5: 'html', css3: 'css', 'google cloud': 'gcp', restful: 'rest api', 'tailwind css': 'tailwind', dsa: 'data structures'
};

const canonicalSkill = (skill) => SKILL_ALIASES[skill] || skill;

const findSkills = (lowerText) =>
    [...new Set(HARD_SKILLS.filter((skill) => skill.length > 1 && containsTerm(lowerText, skill)).map(canonicalSkill))];

const STOPWORDS =new Set('a an and are as at be by for from in into is it of on or our that the their this to was were with using used via across over under within per new'.split(' '));

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const containsTerm = (haystack, term) =>
    new RegExp(`(?:^|[^a-z0-9+#.])${escapeRegex(term)}(?=$|[^a-z0-9+#])`, 'i').test(haystack);

const clamp01 = (value) => Math.max(0, Math.min(1, value));

const wordsOf = (line) => line.split(/\s+/).filter(Boolean);

const normalizeHeading = (line) => line.toLowerCase().replace(/[^a-z& ]+/g, ' ').replace(/\s+/g, ' ').trim();

const detectHeading = (line) => {
    const words = wordsOf(line);
    if (words.length === 0 || words.length > 5) return null;
    const normalized = normalizeHeading(line);
    for (const [section, headings] of Object.entries(SECTION_HEADINGS)) {
        if (headings.includes(normalized)) return section;
    }
    return null;
};

const looksLikeContactOrDate = (line) =>
    /@|https?:\/\/|linkedin|github\.com|\+?\d[\d\s-]{8,}\d/.test(line.toLowerCase())
    || /^\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|\d{4})\b/i.test(line);

// Splits the resume into sections keyed by detected heading and collects bullets.
export const parseResumeStructure = (resumeText) => {
    const lines = resumeText.split(/\r?\n/).map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const sections = {};
    const sectionOrder = [];
    let current = 'header';
    sections[current] = [];

    const glyphBullets = [];
    for (const line of lines) {
        const heading = detectHeading(line);
        if (heading) {
            current = heading;
            if (!sections[current]) {
                sections[current] = [];
                sectionOrder.push(current);
            }
            continue;
        }
        sections[current].push(line);

        if (BULLET_GLYPHS.test(line) && wordsOf(line.replace(BULLET_GLYPHS, '')).length >= 3) {
            glyphBullets.push({ text: line.replace(BULLET_GLYPHS, '').trim(), section: current });
        } else if (glyphBullets.length > 0
            && /^[a-z(]/.test(line)
            && !looksLikeContactOrDate(line)
            && glyphBullets[glyphBullets.length - 1].section === current) {
            // Wrapped continuation of the previous bullet.
            glyphBullets[glyphBullets.length - 1].text += ` ${line}`;
        }
    }

    // Fallback for PDFs whose bullet glyphs were dropped during extraction:
    // treat sentence-like lines in experience/projects sections as bullets.
    let bullets = glyphBullets;
    if (glyphBullets.length < 3) {
        bullets = [];
        for (const section of ['experience', 'projects', 'achievements']) {
            for (const line of sections[section] || []) {
                if (wordsOf(line).length >= 6 && !looksLikeContactOrDate(line)) {
                    bullets.push({ text: line.replace(BULLET_GLYPHS, '').trim(), section });
                }
            }
        }
    }

    return { lines, sections, sectionOrder, bullets, usedGlyphBullets: glyphBullets.length >= 3 };
};

const firstWord = (text) => (wordsOf(text)[0] || '').toLowerCase().replace(/[^a-z-]/g, '');

const isStrongOpener = (text) => {
    const lower = text.toLowerCase();
    if (WEAK_OPENERS.some((opener) => lower.startsWith(opener))) return false;
    const word = firstWord(text);
    if (STRONG_VERBS.has(word)) return true;
    // Accept other past-tense verbs ("Containerized", "Dockerized") but not adjectives like "Experienced".
    return word.length > 4 && word.endsWith('ed') && !['experienced', 'skilled', 'detailed', 'talented', 'interested', 'motivated', 'dedicated'].includes(word);
};

const METRIC_PATTERN = /(?:\d+(?:[.,]\d+)?\s*(?:%|percent|x\b|k\b|m\b|\+|ms\b|s\b|hrs?\b|hours?|days?|weeks?|months?|years?|users?|customers?|clients?|members?|people|students?|downloads?|requests?|transactions?|records?|leads?|sales|lakhs?|crores?))|(?:[$₹€£]\s?\d)|(?:\b\d{2,}\b)|(?:\b(?:doubled|tripled|halved)\b)/i;

const PASSIVE_PATTERN = /\b(?:was|were|been|being|is|are)\s+\w+ed\b(?:\s+by\b)?/i;

const check = (key, label, weight, ratio, message) => ({
    key,
    label,
    weight,
    score: Math.round(clamp01(ratio) * weight * 10) / 10,
    passed: clamp01(ratio) >= 0.8,
    message
});

export const analyzeResume = (resumeText, meta = {}) => {
    const { pages = null, fileSizeBytes = null } = meta;
    const structure = parseResumeStructure(resumeText);
    const { lines, sections, bullets } = structure;
    const fullText = lines.join('\n');
    const lowerText = fullText.toLowerCase();
    const allWords = wordsOf(fullText);
    const wordCount = allWords.length;

    // ---------------- CONTENT (40) ----------------
    // Parse rate: garbled glyphs, (cid:x) markers, letter-spaced text or tokens glued together.
    const garbledTokens = allWords.filter((word) => /\(cid:\d+\)|�|[\u0000-\u0008]/.test(word) || word.length > 40).length;
    const singleCharTokens = allWords.filter((word) => /^[a-z]$/i.test(word) && !/^[aAI]$/.test(word)).length;
    const parseNoise = wordCount === 0 ? 1 : (garbledTokens + singleCharTokens * 0.5) / wordCount;
    // Very little text usually means it lives in images or graphics the ATS can't read.
    const parseRatio = wordCount < 60 ? 0.2 : clamp01(1 - parseNoise * 8);
    const parseCheck = check('parse', 'ATS parse rate', 8, parseRatio,
        parseRatio >= 0.8
            ? 'Text extracted cleanly; an ATS should read this file without trouble.'
            : wordCount < 60
                ? `Only ${wordCount} words could be extracted. Text may be inside images, tables, or graphics an ATS can't read.`
                : 'Some text extracted as broken characters or letter-spaced words. Avoid icons-as-text, custom fonts, and text boxes.');

    const bulletCount = bullets.length;
    const quantified = bullets.filter((bullet) => METRIC_PATTERN.test(bullet.text)).length;
    const quantRatio = bulletCount === 0 ? 0 : quantified / bulletCount;
    // Full marks at >= 60% of bullets carrying a metric.
    const quantCheck = check('quantify', 'Quantifying impact', 12, bulletCount === 0 ? 0 : quantRatio / 0.6,
        bulletCount === 0
            ? 'No bullet points detected in experience or projects. Describe your work as bullet points with measurable results.'
            : quantRatio >= 0.6
                ? `${quantified} of ${bulletCount} bullet points include a number or metric — strong evidence of impact.`
                : `${quantified} of ${bulletCount} bullet points include a number or metric (aim for 60%+). Add %, ₹/$, time saved, users, or scale.`);

    const strongBullets = bullets.filter((bullet) => isStrongOpener(bullet.text)).length;
    const weakBullets = bullets.filter((bullet) => WEAK_OPENERS.some((opener) => bullet.text.toLowerCase().startsWith(opener)));
    const passiveBullets = bullets.filter((bullet) => PASSIVE_PATTERN.test(bullet.text)).length;
    const actionRatio = bulletCount === 0 ? 0 : (strongBullets - passiveBullets * 0.5) / bulletCount;
    const actionCheck = check('action', 'Action verbs & active voice', 8, actionRatio / 0.85,
        bulletCount === 0
            ? 'Start each bullet with a strong action verb such as "Built", "Reduced", or "Led".'
            : weakBullets.length > 0
                ? `${weakBullets.length} bullet(s) open with weak phrasing like "${firstWord(weakBullets[0].text)}…". Lead with what you achieved, e.g. "Built", "Reduced", "Launched".`
                : `${strongBullets} of ${bulletCount} bullets start with a strong action verb${passiveBullets ? `; ${passiveBullets} use passive voice` : ''}.`);

    const openerCounts = {};
    for (const bullet of bullets) {
        const word = firstWord(bullet.text);
        if (word) openerCounts[word] = (openerCounts[word] || 0) + 1;
    }
    const contentWordCounts = {};
    for (const bullet of bullets) {
        for (const raw of wordsOf(bullet.text.toLowerCase())) {
            const word = raw.replace(/[^a-z]/g, '');
            if (word.length > 3 && !STOPWORDS.has(word)) contentWordCounts[word] = (contentWordCounts[word] || 0) + 1;
        }
    }
    const repeatedOpeners = Object.entries(openerCounts).filter(([, count]) => count >= 3).map(([word]) => word);
    const overusedWords = Object.entries(contentWordCounts)
        .filter(([word, count]) => count >= Math.max(4, Math.ceil(bulletCount * 0.4)) && !HARD_SKILLS.includes(word))
        .map(([word]) => word);
    const repetitionCheck = check('repetition', 'Repetition', 6, 1 - (repeatedOpeners.length * 0.35 + overusedWords.length * 0.2),
        repeatedOpeners.length || overusedWords.length
            ? `Repeated wording: ${[...repeatedOpeners, ...overusedWords].slice(0, 4).map((word) => `"${word}"`).join(', ')}. Vary your verbs and phrasing.`
            : 'Good variety in bullet openers and wording.');

    // Mechanics: doubled words, lowercase bullet starts, inconsistent trailing punctuation, very long bullets.
    const doubledWords = (bullets.map((bullet) => bullet.text).join('\n').match(/\b(\w{2,})\s+\1\b/gi) || []).filter((match) => !/^\d/.test(match)).length;
    const lowercaseStarts = bullets.filter((bullet) => /^[a-z]/.test(bullet.text)).length;
    const withPeriod = bullets.filter((bullet) => /\.$/.test(bullet.text)).length;
    const inconsistentPunctuation = bulletCount >= 4 && withPeriod > 0 && withPeriod < bulletCount
        ? Math.min(withPeriod, bulletCount - withPeriod) / bulletCount
        : 0;
    const mechanicsPenalty = doubledWords * 0.2 + (bulletCount ? lowercaseStarts / bulletCount : 0) + inconsistentPunctuation * 1.5;
    const mechanicsIssues = [];
    if (doubledWords) mechanicsIssues.push(`${doubledWords} repeated word(s) like "the the"`);
    if (lowercaseStarts) mechanicsIssues.push(`${lowercaseStarts} bullet(s) starting in lowercase`);
    if (inconsistentPunctuation) mechanicsIssues.push('inconsistent periods at the end of bullets');
    const mechanicsCheck = check('mechanics', 'Spelling & consistency', 6, 1 - mechanicsPenalty,
        mechanicsIssues.length ? `Found ${mechanicsIssues.join(', ')}.` : 'No obvious typos or punctuation inconsistencies found.');

    // ---------------- FORMAT (15) ----------------
    let lengthRatio;
    let lengthMessage;
    if (wordCount < 200) {
        lengthRatio = 0.2;
        lengthMessage = `Only ${wordCount} words — too thin. Most strong resumes have 400–800 words.`;
    } else if (wordCount < 350) {
        lengthRatio = 0.6;
        lengthMessage = `${wordCount} words — a bit short. Add detail to experience and projects (aim for 400–800).`;
    } else if (wordCount <= 850) {
        lengthRatio = 1;
        lengthMessage = `${wordCount} words — a good length.`;
    } else if (wordCount <= 1100) {
        lengthRatio = 0.7;
        lengthMessage = `${wordCount} words — on the long side. Trim older or less relevant points.`;
    } else {
        lengthRatio = 0.4;
        lengthMessage = `${wordCount} words — too long. Recruiters skim; keep it to 1–2 pages.`;
    }
    if (pages && pages > 2) {
        lengthRatio = Math.min(lengthRatio, 0.4);
        lengthMessage += ` The file is ${pages} pages; keep it to 1–2.`;
    }
    const lengthCheck = check('length', 'Resume length', 5, lengthRatio, lengthMessage);

    const longBullets = bullets.filter((bullet) => wordsOf(bullet.text).length > 30).length;
    const bulletStructureRatio = bulletCount < 4
        ? bulletCount / 6
        : 1 - (longBullets / bulletCount) * 1.5;
    const bulletCheck = check('bullets', 'Bullet points', 5, bulletStructureRatio,
        bulletCount < 4
            ? `Only ${bulletCount} bullet point(s) detected. Use 3–5 concise bullets per role or project.`
            : longBullets
                ? `${longBullets} bullet(s) exceed 30 words. Keep bullets to 1–2 lines.`
                : `${bulletCount} concise bullet points — easy to scan.`);

    let fileRatio = 1;
    let fileMessage = 'PDF format and file size are ATS-friendly.';
    if (fileSizeBytes && fileSizeBytes > 2 * 1024 * 1024) {
        fileRatio = 0.4;
        fileMessage = `File is ${(fileSizeBytes / (1024 * 1024)).toFixed(1)} MB. Keep it under 2 MB — large files usually mean embedded images.`;
    } else if (fileSizeBytes && fileSizeBytes > 1024 * 1024) {
        fileRatio = 0.7;
        fileMessage = `File is ${(fileSizeBytes / (1024 * 1024)).toFixed(1)} MB. Under 1 MB is safest for ATS uploads.`;
    }
    const fileCheck = check('file', 'File format & size', 5, fileRatio, fileMessage);

    // ---------------- SECTIONS (20) ----------------
    const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(fullText);
    const hasPhone = (fullText.match(/\+?\(?\d[\d\s().-]{7,16}\d/g) || [])
        .some((candidate) => {
            const digits = candidate.replace(/\D/g, '').length;
            return digits >= 10 && digits <= 13 && !/(?:19|20)\d{2}\s*[-–]\s*(?:19|20)\d{2}/.test(candidate);
        });
    const hasLinkedIn = /linkedin\.com\/in\/|linkedin/i.test(fullText);
    const hasProfileLink = /github\.com\/|github|portfolio|behance|dribbble|\b[a-z0-9-]+\.(?:dev|io|me|site|vercel\.app|netlify\.app)\b/i.test(fullText);
    const hasLocation = /\b[A-Z][a-z]+,\s*(?:[A-Z]{2}|[A-Z][a-z]+)\b/.test((sections.header || []).join(' '));
    const contactRatio = (hasEmail ? 0.35 : 0) + (hasPhone ? 0.25 : 0) + (hasLinkedIn ? 0.2 : 0) + (hasProfileLink ? 0.1 : 0) + (hasLocation ? 0.1 : 0);
    const missingContact = [
        !hasEmail && 'email',
        !hasPhone && 'phone number',
        !hasLinkedIn && 'LinkedIn URL',
        !hasProfileLink && 'GitHub/portfolio link',
        !hasLocation && 'city, state/country'
    ].filter(Boolean);
    const contactCheck = check('contact', 'Contact information', 8, contactRatio,
        missingContact.length === 0
            ? 'All key contact details are present.'
            : contactRatio >= 0.8
                ? `Key contact details are present. Optionally add: ${missingContact.join(', ')}.`
                : `Missing: ${missingContact.join(', ')}.`);

    const has = (section) => (sections[section] || []).length > 0;
    const hasWorkOrProjects = has('experience') || has('projects');
    const essentialRatio = ((has('experience') ? 0.35 : has('projects') ? 0.25 : 0)
        + (has('education') ? 0.25 : 0)
        + (has('skills') ? 0.25 : 0)
        + (has('summary') ? 0.15 : 0)
        + (has('projects') && has('experience') ? 0.1 : 0));
    const missingSections = [
        !has('experience') && 'Experience',
        !has('education') && 'Education',
        !has('skills') && 'Skills',
        !has('summary') && 'Summary',
        !has('projects') && 'Projects'
    ].filter(Boolean);
    const sectionsCheck = check('sections', 'Essential sections', 8, essentialRatio,
        missingSections.length
            ? `No clear heading found for: ${missingSections.join(', ')}. Use standard section titles on their own line so an ATS can map them.`
            : 'All standard sections are clearly labelled.');

    const extrasCount = ['certifications', 'achievements'].filter(has).length;
    const extrasCheck = check('extras', 'Achievements & certifications', 4, extrasCount / 1,
        extrasCount ? 'Includes achievements, certifications, or activities that add credibility.' : 'Add a Certifications, Awards, or Activities section to stand out.');

    // ---------------- SKILLS (15) ----------------
    const hardSkillsFound = findSkills(lowerText);
    const skillsSectionText = (sections.skills || []).join(' ').toLowerCase();
    const experienceText = [...(sections.experience || []), ...(sections.projects || [])].join(' ').toLowerCase();
    const evidencedSkills = findSkills(experienceText).filter((skill) => hardSkillsFound.includes(skill));
    const hardRatio = Math.min(hardSkillsFound.length / 12, 1) * 0.6
        + (hardSkillsFound.length ? Math.min(evidencedSkills.length / Math.max(4, hardSkillsFound.length * 0.5), 1) * 0.4 : 0);
    const hardAdvice = hardRatio >= 0.8 ? '' : `${hardSkillsFound.length < 12 ? 'List more role-relevant tools. ' : ''}${evidencedSkills.length < hardSkillsFound.length * 0.5 ? 'Mention skills inside bullets to prove you used them.' : ''}`;
    const hardCheck = check('hardSkills', 'Hard skills', 10, hardRatio,
        hardSkillsFound.length === 0
            ? 'No recognizable hard skills found. List tools, languages, and platforms you actually use.'
            : `${hardSkillsFound.length} hard skills found; ${evidencedSkills.length} are backed up in your experience/projects. ${hardAdvice}`.trim());

    const softFound = [...new Set([
        ...SOFT_SKILLS.filter((skill) => containsTerm(lowerText, skill)),
        ...Object.entries(SOFT_SKILL_EVIDENCE)
            .filter(([, verbs]) => verbs.some((verb) => containsTerm(lowerText, verb)))
            .map(([skill]) => skill)
    ])];
    const softCheck = check('softSkills', 'Soft skills', 5, softFound.length / 3,
        softFound.length >= 3
            ? `Shows soft skills: ${softFound.slice(0, 4).join(', ')}.`
            : softFound.length
                ? `Shows ${softFound.join(', ')}. Add more evidence, e.g. "Mentored 2 interns" or "Presented to stakeholders".`
                : 'Show soft skills through results, e.g. "Led a team of 4" or "Presented to stakeholders".');

    // ---------------- STYLE (10) ----------------
    const buzzwordsFound = [...new Set(BUZZWORDS.filter((word) => containsTerm(lowerText, word)))];
    const buzzCheck = check('buzzwords', 'Buzzwords & clichés', 4, 1 - buzzwordsFound.length * 0.25,
        buzzwordsFound.length
            ? `Replace clichés with evidence: ${buzzwordsFound.slice(0, 4).map((word) => `"${word}"`).join(', ')}.`
            : 'No filler buzzwords found.');

    const pronounHits = bullets.filter((bullet) => /\b(?:i|me|my|myself|we|our)\b/i.test(bullet.text)).length
        + ((sections.summary || []).join(' ').match(/\b(?:I|me|my|myself)\b/g) || []).length;
    const pronounCheck = check('pronouns', 'Personal pronouns', 3, 1 - pronounHits * 0.25,
        pronounHits ? `Found ${pronounHits} use(s) of "I/me/my/we". Resumes are written in implied first person — drop the pronouns.` : 'No personal pronouns — reads professionally.');

    const emailMatch = fullText.match(/([a-z0-9._%+-]+)@([a-z0-9.-]+\.[a-z]{2,})/i);
    let emailRatio = hasEmail ? 1 : 0;
    let emailMessage = hasEmail ? 'Email address looks professional.' : 'Add a professional email address.';
    if (emailMatch) {
        const local = emailMatch[1].toLowerCase();
        const digits = (local.match(/\d/g) || []).length;
        if (/(cool|cute|sexy|baby|king|queen|princess|angel|rock|devil|boss|gamer|lover|hot)/.test(local) || digits > 4) {
            emailRatio = 0.3;
            emailMessage = `"${emailMatch[0]}" may look unprofessional. Use a firstname.lastname style address.`;
        }
    }
    const emailCheck = check('email', 'Professional email', 3, emailRatio, emailMessage);

    const categories = [
        { key: 'content', label: 'Content', checks: [parseCheck, quantCheck, actionCheck, repetitionCheck, mechanicsCheck] },
        { key: 'format', label: 'Format', checks: [lengthCheck, bulletCheck, fileCheck] },
        { key: 'sections', label: 'Sections', checks: [contactCheck, sectionsCheck, extrasCheck] },
        { key: 'skills', label: 'Skills', checks: [hardCheck, softCheck] },
        { key: 'style', label: 'Style', checks: [buzzCheck, pronounCheck, emailCheck] }
    ].map((category) => {
        const earned = category.checks.reduce((sum, item) => sum + item.score, 0);
        const possible = category.checks.reduce((sum, item) => sum + item.weight, 0);
        return {
            ...category,
            earned: Math.round(earned * 10) / 10,
            possible,
            score: Math.round((earned / possible) * 100),
            issues: category.checks.filter((item) => !item.passed).length
        };
    });

    const rawScore = categories.reduce((sum, category) => sum + category.earned, 0);
    // Curve so the 90s are reserved for genuinely excellent resumes (raw 80 -> ~76, raw 95 -> ~94).
    let score = 100 * Math.pow(rawScore / 100, 1.25);

    // Hard caps: a single major gap holds the overall score down, like Enhancv's critical issues.
    if (parseRatio < 0.5) score = Math.min(score, 45);
    if (!hasWorkOrProjects) score = Math.min(score, 60);
    if (!hasEmail && !hasPhone) score = Math.min(score, 55);
    if (bulletCount === 0 || quantRatio < 0.2) score = Math.min(score, 72);
    if (bulletCount > 0 && actionRatio < 0.5) score = Math.min(score, 78);
    if (!has('skills')) score = Math.min(score, 80);
    score = Math.max(0, Math.min(100, Math.round(score)));

    const allChecks = categories.flatMap((category) => category.checks);
    const strengths = allChecks
        .filter((item) => item.passed)
        .sort((a, b) => b.weight - a.weight)
        .map((item) => `✓ ${item.label}: ${item.message}`);
    // Order problems by points lost so the most valuable fixes come first.
    const problems = allChecks
        .filter((item) => !item.passed)
        .sort((a, b) => (b.weight - b.score) - (a.weight - a.score));
    const improvements = problems
        .filter((item) => item.score / item.weight < 0.5)
        .map((item) => `✗ ${item.label}: ${item.message}`);
    const recommendations = problems
        .filter((item) => item.score / item.weight >= 0.5)
        .map((item) => `${item.label}: ${item.message}`);

    const formatAnalysis = [
        '📊 Resume Analysis Summary:',
        ...categories.map((category) => `• ${category.label}: ${category.score}% (${category.issues} issue${category.issues === 1 ? '' : 's'})`),
        `• ${wordCount} words${pages ? ` across ${pages} page${pages === 1 ? '' : 's'}` : ''}, ${bulletCount} bullet points, ${quantified} with metrics`,
        `• Sections detected: ${structure.sectionOrder.join(', ') || 'none'}`
    ].join('\n');

    return {
        score,
        issueCount: problems.length,
        categories: categories.map(({ key, label, score: categoryScore, issues, checks }) => ({
            key,
            label,
            score: categoryScore,
            issues,
            checks: checks.map(({ key: checkKey, label: checkLabel, passed, message, score: checkScore, weight }) => ({
                key: checkKey,
                label: checkLabel,
                passed,
                message,
                score: checkScore,
                weight
            }))
        })),
        strengths: strengths.slice(0, 6),
        improvements: improvements.slice(0, 8),
        recommendations: recommendations.slice(0, 6),
        formatAnalysis
    };
};

// Local, no-AI comparison of the resume against a job description using the
// known skills list. Returns null when the job description names no recognizable skills.
export const matchJobKeywords = (resumeText, jobDescription) => {
    const required = findSkills((jobDescription || '').toLowerCase());
    if (required.length === 0) return null;
    const resumeSkills = new Set(findSkills(resumeText.toLowerCase()));
    const matchedKeywords = required.filter((skill) => resumeSkills.has(skill));
    const missingKeywords = required.filter((skill) => !resumeSkills.has(skill));
    return {
        score: Math.round((matchedKeywords.length / required.length) * 100),
        matchedKeywords,
        missingKeywords
    };
};
