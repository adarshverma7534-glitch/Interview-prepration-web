# InterviewX frontend

Plain HTML, CSS and JavaScript. No build step.

## Run
Open this folder in VS Code and start Live Preview (or Live Server) on `index.html`.
If you open the files by double-click, AI calls are blocked and the pages use simple built-in checks.

## Run with AI feedback (backend)
1. Start the backend from its own folder (keep it outside this one): `npm start`. It runs at http://localhost:3001.
2. Open the site with Live Preview. Practice and Mock interview now use the AI.
3. If the server is off, the pages still work with simple checks.

The backend address is set in `js/api.js` (`API_BASE`).

## Structure
- `index.html` Home page
- `practice.html` Practice page (role, question, STAR form, feedback)
- `dashboard.html` Dashboard (progress by role, STAR strengths). Reads answers saved by the Practice page.
- `mock.html` Mock interview (chat, 4 questions). Follow-ups come from the AI, or from simple rules if the server is off.
- `login.html` Log in / Sign up (demo only, nothing is saved)
- `css/styles.css` Shared styles. Brand colors are CSS variables at the top.
- `js/questions.js` Question bank by role. Add roles and questions here.
- `js/practice.js` Practice page logic
- `js/dashboard.js` Dashboard logic
- `js/mock.js` Mock interview logic
- `js/api.js` Sends requests to the backend
- `js/auth.js` Login / Sign up form logic (validation, show password)
- `assets/logo.png` Logo

## Next steps
1. Login is demo only for now. Add real accounts in the backend
2. Drafts save in this browser (localStorage). Later: save to a database per user
3. Technical prep: quizzes and coding practice