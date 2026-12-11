// controllers/atsController.js
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { GEMINI_API_KEY } from '../config/env.js';
import {
    MAX_JOB_DESCRIPTION_LENGTH,
    MAX_RESUME_TEXT_LENGTH,
    describeGeminiFailure,
    reviewResumeForJob
} from '../services/geminiService.js';
import { analyzeResume, matchJobKeywords } from '../services/atsScorer.js';

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 20;

// Enhancv-style ATS readiness scoring lives in services/atsScorer.js.
export const analyzeResumeLocally = (resumeText, meta) => analyzeResume(resumeText, meta);

// A horizontal gap wider than this many font sizes on one line is a column break (a section
// label in a margin column, right-aligned dates), as ATS parsers treat it.
const COLUMN_GAP_FONT_SIZES = 3;

// Rebuilds visual lines from pdf.js text items so headings and bullets survive extraction.
export const extractPageText = (items) => {
    const lines = [];
    let current = '';
    let lastY = null;
    let lastRight = null;
    const endLine = () => {
        if (current) lines.push(current);
        current = '';
        lastY = null;
        lastRight = null;
    };
    for (const item of items) {
        if (typeof item.str !== 'string') continue;
        const [, , , scaleY, x, y] = item.transform;
        const fontSize = Math.abs(scaleY) || 10;
        if (item.str.trim()) {
            if (lastY !== null && Math.abs(y - lastY) > fontSize * 0.5) {
                endLine();
            } else if (lastRight !== null && x - lastRight > fontSize * COLUMN_GAP_FONT_SIZES) {
                endLine();
            } else if (current && lastRight !== null && x - lastRight > fontSize * 0.15 && !/\s$/.test(current)) {
                current += ' ';
            }
            current += item.str;
            lastY = y;
            lastRight = x + (item.width || 0);
        } else if (current && !/\s$/.test(current)) {
            // Whitespace items can span a whole column gap, so they don't move lastRight.
            current += ' ';
        }
        if (item.hasEOL) endLine();
    }
    endLine();
    return lines.map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
};

export const checkATSScore = async (req, res) => {
    try {
        const resumeFile = req.files?.resume;

        if (!resumeFile) {
            return res.status(400).json({ message: 'Resume file is required' });
        }
        if (resumeFile.size > MAX_PDF_SIZE_BYTES) {
            return res.status(413).json({ message: 'Resume PDF must be 10 MB or smaller' });
        }
        if (!Buffer.isBuffer(resumeFile.data)) {
            return res.status(400).json({ message: 'Could not read the uploaded PDF' });
        }
        const pdfHeaderOffset = resumeFile.data.indexOf(Buffer.from('%PDF-'));
        if (resumeFile.mimetype !== 'application/pdf' || pdfHeaderOffset < 0 || pdfHeaderOffset > 1024) {
            return res.status(400).json({ message: 'Upload a valid PDF file' });
        }

        const jobDescription = typeof req.body?.jobDescription === 'string'
            ? req.body.jobDescription.trim()
            : '';
        if (jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
            return res.status(413).json({ message: 'Job description exceeds the 12,000 character limit' });
        }
        const aiConsent = req.body?.aiConsent === 'true';
        const adultConfirmed = req.body?.adultConfirmed === 'true';

        let resumeText = '';
        let pageCount = 0;

        try {
            const uint8Array = new Uint8Array(resumeFile.data);
            const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
            const pdf = await loadingTask.promise;
            pageCount = pdf.numPages;
            if (pdf.numPages > MAX_PDF_PAGES) {
                await loadingTask.destroy();
                return res.status(413).json({ message: `Resume PDF must have ${MAX_PDF_PAGES} pages or fewer` });
            }

            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                resumeText += `${extractPageText(textContent.items)}\n`;
                if (resumeText.length > MAX_RESUME_TEXT_LENGTH) {
                    await loadingTask.destroy();
                    return res.status(413).json({ message: 'Extracted resume text exceeds the analysis limit' });
                }
            }
            await loadingTask.destroy();
        } catch (pdfError) {
            console.error('PDF parsing error:', pdfError.message);
            return res.status(400).json({ message: 'Could not read this PDF. Please upload a valid, text-based resume PDF.' });
        }

        if (!resumeText || resumeText.trim().length === 0) {
            return res.status(400).json({ message: 'No selectable text was found. Scanned PDFs need OCR before analysis.' });
        }

        const atsAnalysis = {
            ...analyzeResume(resumeText, { pages: pageCount, fileSizeBytes: resumeFile.size }),
            keywordMatch: jobDescription ? matchJobKeywords(resumeText, jobDescription) : null
        };
        let jobMatch = null;
        let aiStatus = {
            code: 'not_requested',
            message: 'Gemini review was not requested. Add a job description and opt in for a separate job-match analysis.'
        };

        if (jobDescription) {
            if (!aiConsent || !adultConfirmed) {
                aiStatus = {
                    code: 'consent_required',
                    message: 'Job-specific Gemini analysis was not run. Confirm you are 18+ and consent to send anonymized resume text and the job description.'
                };
            } else if (!GEMINI_API_KEY) {
                aiStatus = {
                    code: 'not_configured',
                    message: 'Local ATS analysis is complete. Gemini is not configured on this server.'
                };
            } else {
                try {
                    jobMatch = await reviewResumeForJob(resumeText, jobDescription);
                    aiStatus = {
                        code: 'complete',
                        message: 'Gemini analysis is complete. Review suggestions before using them.'
                    };
                } catch (error) {
                    console.error('Gemini resume review failed:', error.message);
                    const aiFailure = describeGeminiFailure(error);
                    return res.status(502).json({
                        success: false,
                        message: 'Gemini review could not run, but your local ATS score is ready.',
                        atsScore: atsAnalysis,
                        aiStatus: aiFailure
                    });
                }
            }
        }

        res.json({
            success: true,
            atsScore: atsAnalysis,
            jobMatch,
            aiStatus
        });

    } catch (error) {
        console.error('ATS Check Error:', error);
        res.status(500).json({ 
            message: 'Failed to analyze resume',
            error: error.message 
        });
    }
};

export const getSuggestions = async (req, res) => {
    try {
        const { resumeText, section } = req.body;

        if (!resumeText || !section) {
            return res.status(400).json({ message: 'Resume text and section are required' });
        }

        // Enhanced section-specific suggestions
        const sectionSuggestions = {
            'summary': [
                '📝 Keep your summary to 2-3 impactful sentences',
                '🎯 Start with your professional title and years of experience',
                '💡 Highlight 2-3 key skills most relevant to target roles',
                '📊 Include a notable achievement with metrics if possible',
                '🔑 Use keywords from job descriptions you\'re targeting'
            ],
            'experience': [
                '🚀 Start each bullet with strong action verbs (Developed, Implemented, Led)',
                '📊 Quantify achievements: "Increased performance by 40%", "Served 10,000+ users"',
                '🛠️ Include specific technologies used in each role',
                '📈 Show career progression and increasing responsibilities',
                '🎯 Focus on impact and results, not just daily tasks',
                '⏱️ Use recent and relevant experience (last 3-5 years)'
            ],
            'education': [
                '🎓 List degree, institution, and graduation year clearly',
                '📊 Include CGPA/GPA if above 7.0/3.0',
                '📚 Add relevant coursework for entry-level positions',
                '🏆 Mention academic achievements, scholarships, or honors',
                '📜 Include relevant certifications and online courses'
            ],
            'skills': [
                '📂 Organize skills by category: Languages, Frameworks, Tools, Databases',
                '🎯 Prioritize skills mentioned in target job descriptions',
                '⭐ List your strongest/most proficient skills first',
                '🔄 Include both technical and soft skills',
                '📈 Add proficiency levels (Expert, Intermediate) if space allows',
                '🚫 Remove outdated or irrelevant technologies'
            ],
            'projects': [
                '💡 Start with project name and your role clearly defined',
                '🛠️ List tech stack used: "Built with React, Node.js, MongoDB"',
                '📊 Include metrics: users, performance improvements, data processed',
                '🔗 Add live demo links and GitHub repository URLs',
                '🎯 Describe the problem solved and your specific contribution',
                '👥 Mention team size and collaboration if applicable'
            ],
            'contact': [
                '📧 Use a professional email (firstname.lastname@gmail.com)',
                '📱 Include phone number with country code',
                '💼 Add LinkedIn profile URL (customize your URL)',
                '💻 Include GitHub profile for tech roles',
                '🌐 Add portfolio website if you have one',
                '📍 City/State is enough - full address not needed'
            ],
            'certifications': [
                '📜 List certification name, issuing organization, and date',
                '✅ Include certification ID or verification link if available',
                '🎯 Prioritize industry-recognized certifications',
                '📅 Keep certifications current - note expiry dates',
                '🔝 Place most relevant certifications at the top'
            ]
        };

        const defaultSuggestions = [
            '✍️ Be specific and concise in all descriptions',
            '🔑 Use keywords from job descriptions you\'re applying to',
            '📊 Quantify achievements wherever possible',
            '✅ Proofread for grammar and spelling errors',
            '📐 Keep formatting consistent throughout',
            '📄 Aim for 1 page (entry-level) or 2 pages max (experienced)'
        ];

        const suggestions = sectionSuggestions[section.toLowerCase()] || defaultSuggestions;

        res.json({
            success: true,
            suggestions
        });

    } catch (error) {
        console.error('Suggestions Error:', error);
        res.status(500).json({ 
            message: 'Failed to generate suggestions',
            error: error.message 
        });
    }
};
