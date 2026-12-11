# Smart Resume Builder

Smart Resume Builder is a full-stack resume editor for creating, saving, previewing, and exporting professional resumes. It includes multiple templates, authentication, AI-assisted suggestions, and a local ATS (Applicant Tracking System) score checker for uploaded PDF resumes.

> Gemini is optional and does not replace the local resume-readiness score. It adds a separate job-description match review when the user opts in.

## Features

- Create and edit resumes with a live preview
- Edit LaTeX source with syntax highlighting, automatic browser-based PDF compilation, and `.tex` export
- Choose from 12 logo-free resume templates with live previews, accent colours and spacing controls
- Create a compact, single-column LaTeX resume from the form and refine the source before exporting a PDF
- Save, update, list, and delete resumes
- Export resumes to PDF
- Get AI-powered suggestions for resume sections
- Upload a PDF and receive a local resume-readiness score with:
  - Resume structure checks
  - Contact information checks
  - Action-verb and quantified-achievement checks
  - Technical-skill detection
  - Resume length and formatting feedback
- Optionally compare resume text with a target job description using Gemini for job-match keywords and fact-grounded rewrite drafts
- Email/password authentication
- Optional Google and GitHub OAuth
- Password-reset email flow
- Responsive React interface

## Product architecture

```mermaid
flowchart LR
    User[Applicant] --> UI[React + Vite web app]
    UI -->|REST / JSON / multipart PDF| API[Express API]
    API --> DB[(MongoDB)]
    API --> PDF[PDF.js text extraction]
    API --> Suggestions[OpenAI section suggestions]
    API -. explicit opt-in only .-> Gemini[Gemini job-match review]
    UI -->|LaTeX source| Editor[CodeMirror editor]
    Editor --> WASM[Browser WebAssembly compiler]
    WASM --> PDFPreview[PDF preview / download]
    UI --> Preview[Resume templates and live preview]
    Preview --> Export[Print / PDF export]
```

### Main workflows

```mermaid
flowchart TD
    Start[Create or open a resume] --> Form[Edit form fields]
    Form --> Template[Choose a template]
    Template --> Preview[Review live preview]
    Preview --> Export{Choose output}
    Export -->|Print / PDF| File[Download or print resume]
    Form -->|LaTeX mode| Source[Edit generated .tex source]
    Source --> Compile[Compile in browser]
    Compile --> TexPDF[Preview or download PDF]
```

```mermaid
flowchart TD
    Upload[Upload text-based PDF] --> Validate[Validate file size, PDF header and page count]
    Validate --> Extract[Extract text with PDF.js]
    Extract --> Local[Calculate local readiness score]
    Local --> NeedGemini{Job description + consent + server key?}
    NeedGemini -->|No| LocalResult[Return local score and explain why Gemini was skipped]
    NeedGemini -->|Yes| Review[Send anonymized text and job description to Gemini]
    Review --> Check[Validate keywords and fact-grounded rewrites]
    Check --> Result[Return separate job-match score and suggestions]
```

### ATS checker screen

The local score works without Gemini. Gemini is opt-in and requires a job description and a configured backend key.

![ATS checker upload and Gemini consent screen](docs/images/ats-checker.png)

## Tech stack

### Frontend

- React 19
- Vite
- React Router
- Axios and Fetch
- `html2pdf.js`
- `react-to-print`
- CodeMirror
- Siglum WebAssembly LaTeX compiler

### Backend

- Node.js and Express
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Passport OAuth strategies for Google and GitHub
- Google GenAI SDK for optional Gemini job-match analysis (backend only)
- OpenAI integration for existing resume-section suggestions
- `pdfjs-dist` for PDF text extraction
- CORS and `express-fileupload`

## Project structure

```text
Project-1/
├── Backend/
│   ├── config/
│   │   ├── env.js                 # Environment loading and validation
│   │   └── passport.js            # Google/GitHub Passport configuration
│   ├── controllers/
│   │   ├── authController.js      # Registration, login, OAuth, reset password
│   │   ├── atsController.js       # PDF extraction and ATS scoring
│   │   ├── resumeController.js    # Resume CRUD operations
│   │   └── suggestionController.js # AI-assisted suggestions
│   ├── services/
│   │   └── geminiService.js       # Optional job-match review and response validation
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── tests/
│   │   └── geminiService.test.js  # Structured response and evidence validation
│   ├── models/
│   │   └── Resume.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── atsRoutes.js
│   │   └── resumeRoutes.js
│   ├── utils/
│   │   └── connectDB.js
│   ├── app.js                    # Express middleware and API routes
│   ├── server.js                 # Database connection and server startup
│   ├── user.js                   # User model
│   ├── .env.sample
│   └── package.json
├── docs/
│   └── images/
│       └── ats-checker.png
│
└── Frontend/
    ├── src/
    │   ├── components/
    │   │   ├── templates/         # Resume template components
    │   │   ├── ATSScoreChecker.jsx
    │   │   ├── ResumeForm.jsx
    │   │   ├── ResumePreview.jsx
    │   │   └── ...
    │   ├── api/
    │   ├── Layouts/
    │   ├── theme/
    │   ├── App.jsx
    │   ├── AuthPage.jsx
    │   ├── Dashboard.jsx
    │   ├── GettingStartedPage.jsx
    │   ├── ResumeBuilderPage.jsx
    │   └── main.jsx
    ├── .env.example
    ├── vite.config.js
    └── package.json
```

## Prerequisites

- Node.js 22.3 or newer (required by the backend PDF and Gemini SDK dependencies)
- npm
- MongoDB (local or hosted)

## Local setup

### 1. Clone the repository

```bash
git clone https://github.com/AbhayRaj2209/Project-1.git
cd Project-1
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

Create `Backend/.env` from `Backend/.env.sample`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resume-builder
JWT_SECRET=replace-with-a-long-random-secret

BACKEND_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173
```

The backend requires `MONGO_URI` and `JWT_SECRET`. The Google/GitHub OAuth and email-reset variables are optional. Add the corresponding values from `.env.sample` when those features are needed.

### 3. Install frontend dependencies

Open a second terminal from the repository root:

```bash
cd Frontend
npm install
```

Create `Frontend/.env` from `Frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

`VITE_API_URL` is embedded into the frontend at build time. Set it to the deployed backend URL before creating a production build.

## Run locally

Start the backend:

```bash
cd Backend
npm run dev
```

The API runs at `http://localhost:5000`.

Start the frontend in a second terminal:

```bash
cd Frontend
npm run dev
```

The Vite development server runs at `http://localhost:5173`.

For a production frontend build:

```bash
cd Frontend
npm run build
npm run preview
```

## API endpoints

All API routes are served by the backend.

### Health checks

- `GET /` - API status
- `GET /about` - API information

### Authentication

- `POST /api/signup` - Create an account
- `POST /api/login` - Log in with email and password
- `POST /api/forgot-password` - Request a password-reset email
- `POST /api/reset-password` - Reset a password
- `GET /api/auth/providers` - Check enabled OAuth providers
- `GET /api/auth/google` - Start Google OAuth
- `GET /api/auth/github` - Start GitHub OAuth

### Resumes

- `POST /api/resume/save` - Create a resume
- `GET /api/resume/list` - List the current user's resumes
- `GET /api/resume/:id` - Get one resume
- `PUT /api/resume/:id` - Update a resume
- `DELETE /api/resume/:id` - Delete a resume
- `POST /api/resume/suggest` - Generate section suggestions

### ATS checker and optional Gemini review

- `POST /api/ats/check` - Upload a PDF resume using the `resume` multipart field and receive the local readiness analysis
- Optionally include `jobDescription`, `aiConsent=true`, and `adultConfirmed=true` multipart fields to request a separate Gemini job-match review

The local readiness score always runs without an external AI service. Gemini analysis is optional, requires explicit consent and an 18+ confirmation, and returns a separate job-match estimate with matched/missing keywords and rewrite drafts. The backend keeps the API key server-side. The endpoint accepts PDFs up to 10 MB and 20 pages, limits extracted text and job descriptions, and is rate-limited.

Gemini free-tier availability depends on the Google Cloud project and account; a valid API key alone does not guarantee access. If Google reports that the project is not eligible for free-tier use, check project verification in AI Studio or enable billing. Paid usage may incur charges; review current [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [terms](https://ai.google.dev/gemini-api/terms) before enabling it. The opt-in UI asks users to be 18+ and use anonymized/test data. Without Gemini access, local ATS analysis remains available.

To enable Gemini, set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in `Backend/.env` or your hosting provider’s backend environment. Never put the key in frontend variables.

### Gemini / ATS troubleshooting

| What you see | Check |
| --- | --- |
| Only the local score appears | Gemini needs a job description and the 18+ consent checkbox before you submit the PDF. |
| “Gemini is not configured” | Set `GEMINI_API_KEY` in the backend environment, then restart the backend. The startup log reports whether Gemini is enabled without printing the key. |
| `403 PERMISSION_DENIED` / “free tier is not available for this project” | Check the project’s status/verification in AI Studio. If Google still marks free access unavailable, billing is required for that project; paid requests may incur charges. |
| Gemini review fails but a local score is shown | Check the backend terminal for the provider error; verify that the key is valid, the configured model is available to the project, and the API quota is not exhausted. |
| PDF cannot be analyzed | Use a readable, text-based PDF under 10 MB and at most 20 pages. Scanned/image-only PDFs need OCR first. |
| Frontend cannot reach the API | Check `VITE_API_URL`, `CORS_ORIGINS`, and that the backend health endpoint (`GET /`) responds. |

The displayed local score is a content/readability heuristic, not a prediction of ATS acceptance or hiring outcomes. The Gemini score is a separate estimate for one job description, not a universal ATS score.

The LaTeX editor compiles source in the browser and saves it with the resume. The first compile requires an internet connection to load the compiler runtime and any missing TeX packages; resume source is not sent to the compiler service. Use the Form mode to enter the resume name and email required for saving.

## Environment variables

The complete lists, comments, OAuth callback examples, and optional email settings are maintained in:

- `Backend/.env.sample`
- `Frontend/.env.example`

For OAuth, the provider callback URLs must match the values configured in Google Cloud Console or GitHub OAuth Apps. In production, set `CLIENT_URL`, `BACKEND_URL`, `CORS_ORIGINS`, and `VITE_API_URL` to the deployed URLs.

## Useful commands

### Backend

```bash
npm run dev       # Start with nodemon
npm start         # Start with Node.js
npm test          # Run backend unit tests
```

### Frontend

```bash
npm run dev       # Start Vite development server
npm run build     # Create production build
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Open a pull request with a clear description.

## Author

**Abhay Raj** - [@AbhayRaj2209](https://github.com/AbhayRaj2209)
