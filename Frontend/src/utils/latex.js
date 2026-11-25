const escapeLatex = (value) => String(value || '').replace(/[\\{}$&%#_^~]/g, (character) => ({
    '\\': '\\textbackslash{}',
    '{': '\\{',
    '}': '\\}',
    '$': '\\$',
    '&': '\\&',
    '%': '\\%',
    '#': '\\#',
    '_': '\\_',
    '^': '\\textasciicircum{}',
    '~': '\\textasciitilde{}',
}[character]));

const formatLatexLines = (value) => {
    const formattedLines = [];
    let listOpen = false;

    for (const rawLine of String(value || '').split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;

        const bullet = line.match(/^[•*-]\s*(.*)$/);
        if (bullet) {
            if (!listOpen) {
                formattedLines.push(String.raw`\begin{itemize}`);
                listOpen = true;
            }
            formattedLines.push(`\\item ${escapeLatex(bullet[1])}`);
            continue;
        }

        if (listOpen) {
            formattedLines.push(String.raw`\end{itemize}`);
            listOpen = false;
        }

        const parts = line.split('|').map((part) => part.trim());
        if (parts.length > 1) {
            formattedLines.push(`\\resumeentry{${escapeLatex(parts.slice(0, -1).join(' | '))}}{${escapeLatex(parts.at(-1))}}`);
        } else {
            formattedLines.push(`${escapeLatex(line)}\\par`);
        }
    }

    if (listOpen) formattedLines.push(String.raw`\end{itemize}`);
    return formattedLines.join('\n');
};

const section = (title, content) => content
    ? [`\\resumesection{${escapeLatex(title)}}`, content]
    : [];

export const generateLatexSource = (resume = {}) => {
    const contact = [
        resume.email,
        resume.phone,
        resume.location,
        resume.linkedin,
        resume.github,
    ].filter(Boolean).map(escapeLatex).join(' \\textbar{} ');

    const projects = (Array.isArray(resume.projects) ? resume.projects : [])
        .map((project) => [
            project.title && `\\resumeentry{${escapeLatex(project.title)}}{${escapeLatex(project.link || '')}}`,
            formatLatexLines(project.description),
            project.technologies && `\\textit{Technologies: ${escapeLatex(project.technologies)}}\\par`,
        ].filter(Boolean).join('\n'))
        .filter(Boolean)
        .join('\n\\smallskip\n');

    return [
        String.raw`\documentclass[10pt,a4paper]{article}`,
        String.raw`\usepackage[margin=0.58in]{geometry}`,
        String.raw`\usepackage[hidelinks]{hyperref}`,
        String.raw`\usepackage{enumitem}`,
        String.raw`\setlist[itemize]{leftmargin=1.2em,topsep=2pt,itemsep=1pt,parsep=0pt}`,
        String.raw`\renewcommand{\familydefault}{\sfdefault}`,
        String.raw`\setlength{\parindent}{0pt}`,
        String.raw`\setlength{\parskip}{2pt}`,
        String.raw`\pagestyle{empty}`,
        String.raw`\raggedbottom`,
        String.raw`\newcommand{\resumesection}[1]{\vspace{7pt}\noindent{\large\bfseries\MakeUppercase{#1}}\par\vspace{2pt}\hrule\vspace{4pt}}`,
        String.raw`\newcommand{\resumeentry}[2]{\noindent\textbf{#1}\hfill{\small\textit{#2}}\par}`,
        String.raw`\begin{document}`,
        String.raw`\begin{center}`,
        `{\\LARGE\\bfseries ${escapeLatex(resume.name || 'Your Name')}}\\par`,
        contact && `{\\small ${contact}}\\par`,
        String.raw`\end{center}`,
        String.raw`\vspace{-5pt}`,
        String.raw`\hrule`,
        ...section('Professional Summary', formatLatexLines(resume.summary)),
        ...section('Experience', formatLatexLines(resume.experience)),
        ...section('Projects', projects),
        ...section('Education', formatLatexLines(resume.education)),
        ...section('Technical Skills', formatLatexLines(resume.skills)),
        ...section('Achievements', formatLatexLines(resume.achievements)),
        ...section('Certifications', formatLatexLines(resume.certifications)),
        ...section('Languages', formatLatexLines(resume.languages)),
        String.raw`\end{document}`,
    ].filter(Boolean).join('\n');
};
