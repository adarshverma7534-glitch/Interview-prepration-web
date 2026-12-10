# Interview-prepration-web
# InterviewX

> **Prepare Smart. Practice Better. Get Hired.**

InterviewX is an interview preparation web app that helps you practice for real interviews in one place: AI-powered mock interviews, a question bank with sample answers, technical and coding prep, and behavioral + HR round preparation.

**Live demo:** _add your Netlify link here_

---

## Features

- **AI Mock Interviews** – practice answering questions with an AI interviewer powered by Google Gemini
- **Question Bank** – commonly asked interview questions with sample answers
- **Technical / Coding Prep** – practice questions for technical rounds
- **Behavioral + HR Prep** – prepare for "Tell me about yourself", strengths/weaknesses, situational questions and more
- **Dashboard** – keep track of your practice
- **Login / Sign up** – user account pages

## Pages

| Page | Purpose |
|------|---------|
| Home | Landing page with overview and call to action |
| Practice | Question bank and practice sections |
| Mock Interview | Interactive mock interview session |
| Dashboard | Your progress and activity |
| Login / Sign up | Account access |

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Node.js
- **AI:** Google Gemini API

## Project Structure

```
interviewx/
├── frontend/     # HTML, CSS, JS (all pages)
├── backend/      # Node.js server
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A Google Gemini API key (get one from [Google AI Studio](https://aistudio.google.com/))

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/interviewx.git
cd interviewx
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

Start the server:

```bash
npm start
```

### 3. Run the frontend

Open `frontend/index.html` in your browser, or use the **Live Server** / **Live Preview** extension in VS Code.

Make sure the API URL used in the frontend JavaScript points to your running backend (for local development, usually `http://localhost:3000`).

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Your Google Gemini API key (required) |
| `PORT` | Port for the backend server (optional) |

> **Never commit your `.env` file.** It is listed in `.gitignore` so your API key stays private.

## Deployment

- **Frontend:** deploy the `frontend` folder on [Netlify](https://www.netlify.com/) (set the base/publish directory to `frontend`).
- **Backend:** deploy the `backend` folder on a Node.js host such as Render or Railway, and add `GEMINI_API_KEY` in the host's environment variables.
- After deploying, update the API URL in the frontend to your live backend URL and allow your Netlify domain in the backend's CORS settings.

## Author

**Your Name** – [GitHub](https://github.com/YOUR-USERNAME)
