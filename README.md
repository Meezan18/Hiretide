<p><img src="client/public/brand/hiretide-logo.svg" alt="Hiretide" height="56"></p>

**Every application lifts the tide.** Track every job application, from applied to hired.

A full-stack web app for placement season: track every job application on a drag-and-drop board, see your whole job hunt as a transit route, and check how well your resume matches each job description.

**Stack:** React, Node.js, Express, SQLite (SQL), JWT auth, Zod validation, Node test runner, GitHub Actions CI

## Features

- **Accounts:** sign up and log in. Passwords are hashed with bcrypt and sessions use JWT tokens.
- **Board and table views:** drag applications between 6 stages (Wishlist, Applied, Online test, Interview, Offer, Rejected) with an Undo toast, or use the table with filters. The board also works from the keyboard.
- **Dashboard route:** your applications drawn as a transit line, with Offer as the destination and Rejected as a branch. Plus follow-ups due and your response rate.
- **Command palette:** press Ctrl+K (⌘K on Mac) to jump to any page or company.
- **Light and dark mode**, remembered between visits and matching your OS setting by default.
- **Responsive:** a sidebar on desktop; a bottom tab bar and vertical route on phones.
- **Animated resume match dial**, skeleton loaders, and toasts for every action.
- **Resume match:** paste a job description to see a match score, the skills you have, the skills you're missing, and suggestions.
  - Works offline with a built-in keyword matcher.
  - Uses AI (Claude) instead when `ANTHROPIC_API_KEY` is set, and falls back to keywords if the AI call fails.
- **Validation everywhere:** every input is checked on the server, with clear error messages for each field.
- **Security:** users can only ever see their own data, all queries are parameterised (no SQL injection), and secrets live in `.env`.
- **Tested:** 21 automated backend tests, run on every push by CI.

## Getting started

### 1. Install the tools (one time)
- **Node.js 22 LTS or newer:** https://nodejs.org (check with `node -v`)
- **Git:** https://git-scm.com (check with `git --version`)
- **VS Code:** https://code.visualstudio.com

### 2. Install dependencies
Open a terminal in this folder and run:
```bash
npm run install:all
```

### 3. Set up environment variables
```bash
# macOS / Linux
cp server/.env.example server/.env
# Windows (PowerShell)
copy server\.env.example server\.env
```

### 4. Run it (two terminals)
**Terminal 1, backend:**
```bash
cd server
npm run dev
```
You should see `API running at http://localhost:4000`.

**Terminal 2, frontend:**
```bash
cd client
npm run dev
```
Open **http://localhost:5173**, create an account, paste your resume on the Profile page and add your first application.

### 5. Run the tests
```bash
cd server
npm test
```

## Save it to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Hiretide v1.3.0"
```
Then create an empty repository on GitHub and follow its instructions to `git push`. CI runs automatically, and you'll see a green ✓ or red ✗ next to each commit.

## Project structure
```
hiretide/
├── server/                     Backend (Node.js + Express)
│   ├── src/
│   │   ├── index.js            Starts the server
│   │   ├── app.js              Middleware + routes wiring
│   │   ├── config.js           Settings from environment variables
│   │   ├── db/
│   │   │   ├── database.js     Opens SQLite, runs migrations
│   │   │   └── migrations/     Numbered SQL files that build the tables
│   │   ├── middleware/         auth, validation, errors, logging
│   │   ├── routes/             API endpoints (auth, profile, applications)
│   │   ├── services/           Business logic (resume matcher, AI)
│   │   └── utils/
│   └── tests/                  Automated tests
├── client/                     Frontend (React + Vite)
│   └── src/
│       ├── main.jsx            Entry point
│       ├── App.jsx             URL → page mapping
│       ├── api.js              All calls to the backend
│       ├── AuthContext.jsx     Logged-in user, shared everywhere
│       ├── ThemeContext.jsx    Light / dark mode
│       ├── ToastContext.jsx    Pop-up notifications with Undo
│       ├── pages/              One file per screen
│       ├── components/         Reusable UI pieces
│       └── styles.css
│   └── public/brand/           Logo, app icons, brand sheet
├── practice-bugs/              Debugging practice (see EXERCISES.md)
├── brand-src/                  Scripts that generate the logo files and check colour contrast
├── .github/workflows/ci.yml    Runs tests on every push
├── LEARN.md                    How everything works, for beginners
├── DESIGN.md                   Colours, type, layout and the rules behind the look
├── EXERCISES.md                Debug, build and maintain exercises
├── BUG_LOG.md                  Record of bugs found and fixed
└── CHANGELOG.md                What changed in each version
```

## API reference
All endpoints except register/login need the header `Authorization: Bearer <token>`.

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/api/auth/register` | Create account → `{ token, user }` |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET / PUT | `/api/profile` | Read / update name and resume text |
| GET | `/api/applications?status=&search=` | List your applications |
| GET | `/api/applications/stats` | Dashboard numbers |
| GET | `/api/applications/:id` | One application |
| POST | `/api/applications` | Create |
| PATCH | `/api/applications/:id` | Update some fields |
| DELETE | `/api/applications/:id` | Delete |
| POST | `/api/applications/:id/match` | Score resume vs job description |

## Environment variables (`server/.env`)
| Name | Purpose |
|---|---|
| `PORT` | API port (default 4000) |
| `DB_PATH` | SQLite file location |
| `JWT_SECRET` | Secret for signing login tokens. **Must** be changed in production |
| `ANTHROPIC_API_KEY` | Optional. Enables AI matching |
| `ANTHROPIC_MODEL` | Optional. AI model name |
| `NODE_ENV` | `development` or `production` |

## Deploying (Render, free tier)
1. Push to GitHub.
2. On https://render.com create a **Web Service** from your repo.
3. **Build command:** `npm run build` · **Start command:** `npm start`
4. Add environment variables: `NODE_ENV=production` and a long random `JWT_SECRET`.
5. The backend serves the built React app, so it's one service and one URL.

> Note: on free hosting the SQLite file can be wiped on redeploy. Moving to hosted PostgreSQL is listed in EXERCISES.md as a maintenance task.
