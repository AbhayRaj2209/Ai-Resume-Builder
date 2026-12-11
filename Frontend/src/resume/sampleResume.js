// src/resume/sampleResume.js — fictional resume used for template thumbnails and the dev template gallery.

export const sampleResume = {
    name: 'Aarav Mehta',
    headline: 'Full-Stack Software Engineer',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
    linkedin: 'linkedin.com/in/aaravmehta',
    github: 'github.com/aaravmehta',
    summary: 'Full-stack engineer with 4 years of experience shipping React and Node.js products used by over 200,000 customers. Known for clear communication, mentoring junior engineers and turning ambiguous problems into measurable results.',
    experience: [
        'Northwind Commerce | Senior Software Engineer | Jan 2023 – Present',
        '• Led a team of 4 to rebuild checkout in React and TypeScript, raising conversion by 18%',
        '• Reduced API latency from 900ms to 250ms by adding Redis caching to Node.js services',
        '• Mentored 3 junior engineers and introduced code review guidelines adopted company-wide',
        'Bluepeak Labs | Software Engineer | Jul 2021 – Dec 2022',
        '• Built 12 REST endpoints in Express and MongoDB serving 50,000 daily requests',
        '• Automated CI/CD with GitHub Actions, cutting release time from 3 days to 4 hours',
    ].join('\n'),
    education: [
        'National Institute of Technology | B.Tech, Computer Science | CGPA 8.7/10 | 2017 – 2021',
    ].join('\n'),
    projects: [
        {
            title: 'ResumeAI',
            description: 'LLM-powered resume reviewer used by 3,000 students in its first two months.',
            technologies: 'Next.js, FastAPI, PostgreSQL',
            link: 'github.com/aaravmehta/resumeai',
        },
        {
            title: 'TrackFit',
            description: 'Offline-first fitness tracker with 4.7★ rating and 10k downloads.',
            technologies: 'React Native, Firebase',
            link: '',
        },
    ],
    skills: [
        'Languages: JavaScript, TypeScript, Python, SQL',
        'Frameworks: React, Next.js, Node.js, Express',
        'Tools: Docker, AWS, Redis, Git, Jest',
    ].join('\n'),
    achievements: '• Winner, Smart India Hackathon 2020 among 1,200 teams\n• Speaker at JSConf India 2024',
    certifications: 'AWS Certified Developer – Associate (2023)',
    languages: 'English (Fluent), Hindi (Native)',
};
