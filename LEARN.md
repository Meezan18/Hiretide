# LEARN.md: How Hiretide works, from zero

This guide explains every part of the project in plain language. Read it with the code open beside it. Each section names the exact file to look at.

**How to study this:** don't just read. After each section, *change something* and see what happens: rename a label, log a variable, break a line on purpose. Breaking things and fixing them is how you learn to debug.

**Be honest in interviews.** Say *"I built this with an AI assistant as a tutor, then studied every file, fixed bugs and added features myself."* That's a strong, true story, but only if you've actually done the exercises in `EXERCISES.md`. Interviewers will ask you to explain or change code live.

---

## Contents
1. [The big picture](#1-the-big-picture)
2. [Follow one click from button to database and back](#2-follow-one-click-from-button-to-database-and-back)
3. [Backend fundamentals](#3-backend-fundamentals)
4. [Database fundamentals](#4-database-fundamentals)
5. [Frontend fundamentals](#5-frontend-fundamentals)
6. [Security fundamentals](#6-security-fundamentals)
7. [Debugging: a toolkit](#7-debugging-a-toolkit)
8. [Testing](#8-testing)
9. [Maintaining software](#9-maintaining-software)
10. [Git basics](#10-git-basics)
11. [A 4-week study plan](#11-a-4-week-study-plan)
12. [Interview questions you should be able to answer](#12-interview-questions-you-should-be-able-to-answer)
13. [The interactive UI: how each feature works](#13-the-interactive-ui-how-each-feature-works)

---

## 1. The big picture

A full-stack app has three layers:

```
 ┌──────────────────┐   HTTP request (JSON)   ┌──────────────────┐    SQL     ┌──────────────┐
 │  FRONTEND        │ ──────────────────────▶ │  BACKEND         │ ─────────▶ │  DATABASE    │
 │  React, runs in  │                         │  Node + Express, │            │  SQLite file │
 │  the browser     │ ◀────────────────────── │  runs on server  │ ◀───────── │              │
 └──────────────────┘   HTTP response (JSON)  └──────────────────┘    rows    └──────────────┘
   client/                                      server/                       server/data/
```

- **Frontend (client):** what the user sees and clicks. It runs *in the user's browser*, so users can see and modify its code. Never put secrets here, and never trust it to enforce rules.
- **Backend (server):** receives requests, checks them (who is this? is the data valid?), talks to the database and sends back answers. This is where the real rules live.
- **Database:** stores data permanently in tables, like spreadsheets with strict rules.

They communicate using **HTTP** (the language of the web) and **JSON** (a text format for data):
```json
{ "company": "Zoho", "role": "MTS", "status": "applied" }
```

**Development setup:** two programs run at once.
- `client` → Vite dev server on **port 5173** (serves React, reloads instantly when you save)
- `server` → Express on **port 4000** (the API)

`client/vite.config.js` has a **proxy**: when React calls `/api/...`, Vite forwards it to port 4000.

---

## 2. Follow one click from button to database and back

This is the most important section. Let's trace **"Add application"** end to end. Open each file as you read.

### Step 1: The user fills the form and clicks the button
📄 `client/src/pages/ApplicationFormPage.jsx`

```jsx
const [form, setForm] = useState(EMPTY_FORM);
```
`form` holds what's typed. Every keystroke calls `handleChange`, which updates the state, and React re-draws the input with the new value. This is a **controlled form**.

On submit, `handleSubmit` runs:
```jsx
event.preventDefault();                       // stop the browser's default page reload
const saved = await api.createApplication(form);
navigate(`/applications/${saved.id}`);        // go to the new application's page
```

### Step 2: The API helper sends an HTTP request
📄 `client/src/api.js`

```js
createApplication: (body) => request('POST', '/applications', body),
```
`request()` builds a `fetch` call:
- **Method:** `POST` (meaning "create something")
- **URL:** `/api/applications`
- **Headers:** `Content-Type: application/json` and `Authorization: Bearer <token>`
- **Body:** the form, turned into a JSON string

### Step 3: The request travels to Express
📄 `server/src/app.js`

The request passes through middleware **in order**:
1. `requestLogger` notes the start time
2. `cors()` adds headers that allow cross-origin calls
3. `express.json()` reads the JSON text and turns it into a JavaScript object at `req.body`
4. `app.use('/api/applications', applicationRoutes(db))` matches the URL, so the request goes to that router

### Step 4: Authentication middleware
📄 `server/src/middleware/auth.js` (`requireAuth`)

It reads the token from the `Authorization` header and verifies its signature. If valid, it sets `req.user = { id: 1 }`. If not, it throws a 401 and the request stops here.

### Step 5: Validation middleware
📄 `server/src/middleware/validate.js` + `createSchema` in `applications.routes.js`

The body is checked against a **Zod schema**: is `company` present? Is `status` one of the allowed values? Is the date in `YYYY-MM-DD` format? If anything is wrong, it throws a **400** with a message for each field. That's how the form shows red errors under specific inputs.

### Step 6: The route handler talks to the database
📄 `server/src/routes/applications.routes.js` (`router.post('/', ...)`)

```js
db.prepare(`INSERT INTO applications (user_id, company, ...) VALUES (?, ?, ...)`)
  .run(req.user.id, b.company, ...);
```
A row is added to the `applications` table. Then we `SELECT` it back so we return exactly what's stored.

### Step 7: The response goes back
```js
res.status(201).json(toApplication(row));
```
- **201 Created** status code
- `toApplication` converts database column names (`job_url`) to JavaScript style (`jobUrl`)
- `requestLogger` prints `POST /api/applications 201 6ms` in the server terminal

### Step 8: React receives it and updates the screen
Back in `api.js`, `response.ok` is true, so it returns the parsed JSON. `handleSubmit` gets `saved`, navigates to `/applications/7`, and `ApplicationDetailPage` loads and shows it.

### ✋ Try it now
1. Open the browser DevTools (F12) → **Network** tab.
2. Add an application.
3. Click the `applications` request. Look at **Headers** (method, status, Authorization), **Payload** (what you sent) and **Response** (what came back).
4. Look at the server terminal for the log line.

If you can explain these 8 steps from memory, you understand full-stack development.

---

## 3. Backend fundamentals

### HTTP methods: the verb of a request
| Method | Meaning | In this project |
|---|---|---|
| `GET` | Read | List applications, get stats |
| `POST` | Create (or "do an action") | Register, create application, run match |
| `PUT` | Replace entirely | Update profile |
| `PATCH` | Change some fields | Update application status |
| `DELETE` | Delete | Delete application |

### HTTP status codes: the result of a request
| Code | Meaning | Where we use it |
|---|---|---|
| 200 | OK | Most successful reads/updates |
| 201 | Created | Register, create application |
| 204 | No Content | Delete succeeded, nothing to return |
| 400 | Bad Request: your data is wrong | Validation errors, broken JSON |
| 401 | Unauthorized: who are you? | Missing/expired token, wrong password |
| 404 | Not Found | Wrong id, or someone else's application |
| 409 | Conflict | Email already registered |
| 500 | Server Error: *our* bug | Anything unexpected |

**Debugging rule:** 4xx = the *request* is wrong (check what the frontend sent). 5xx = the *server* is wrong (check the server terminal for the stack trace).

### REST: organising URLs
REST means URLs name **things** (nouns) and the method says **what to do** (verb):
`GET /api/applications/5` = "read application 5", `DELETE /api/applications/5` = "delete application 5".

### Express: routes and middleware
📄 `server/src/app.js`, `server/src/routes/*.js`

- A **route** = method + path + handler function: `router.get('/:id', (req, res) => {...})`
  - `req` = the incoming request (`req.params.id`, `req.query.status`, `req.body`, `req.user`)
  - `res` = your reply (`res.status(201).json(...)`)
- **Middleware** = a function that runs before the handler. It can modify `req`, stop the request, or call `next()` to continue. Examples here: `requireAuth`, `validate(...)`, `requestLogger`.
- **Order matters.** `/stats` is defined before `/:id`, otherwise Express would treat "stats" as an id.

### Centralised error handling
📄 `server/src/middleware/errorHandler.js`, `server/src/utils/httpError.js`

Routes just `throw new HttpError(404, 'Application not found')`. One error handler at the end turns every error into the same JSON shape: `{ "error": "...", "details": {...} }`. Unexpected errors are logged in full but the user only sees a polite message, because stack traces can leak secrets.

### Layers: routes → services
📄 `server/src/services/matcher.js`

Routes handle HTTP (read the request, send the response). **Services** hold business logic as plain functions with no `req` or `res`. That's why `matcher.js` can be tested without starting a server.

### Environment variables
📄 `server/src/config.js`, `server/.env.example`

Settings that change between laptop and server (ports, secrets, API keys) come from `process.env`. `.env` is in `.gitignore` so secrets never reach GitHub. `config.js` refuses to start in production with the default secret. This is called **failing fast**.

### Calling an external API
📄 `server/src/services/aiMatcher.js`

Three lessons from calling something you don't control:
1. **Timeouts:** `AbortSignal.timeout(30000)` so a slow service can't hang your server.
2. **Validate the reply:** even AI output gets checked (`parseResult`).
3. **Fallback:** if it fails, `matcher.js` uses the keyword matcher, so the feature still works.

---

## 4. Database fundamentals

### Tables, rows, columns
📄 `server/src/db/migrations/001_create_users.sql`, `002_create_applications.sql`

A **table** is like a spreadsheet with strict rules. Each **row** is one record, each **column** has a type.

```
users                                   applications
┌────┬───────┬─────────────┬─────┐      ┌────┬─────────┬───────────┬───────────┬─────┐
│ id │ name  │ email       │ ... │      │ id │ user_id │ company   │ status    │ ... │
├────┼───────┼─────────────┼─────┤      ├────┼─────────┼───────────┼───────────┼─────┤
│ 1  │ Priya │ priya@x.com │     │ ◀─┐  │ 1  │ 1       │ Zoho      │ interview │     │
│ 2  │ Ravi  │ ravi@x.com  │     │   └──│ 2  │ 1       │ Freshworks│ applied   │     │
└────┴───────┴─────────────┴─────┘      └────┴─────────┴───────────┴───────────┴─────┘
```

### Keys and constraints: rules the database enforces
- **PRIMARY KEY** (`id`): uniquely identifies each row.
- **FOREIGN KEY** (`user_id REFERENCES users(id)`): every application must belong to a real user. `ON DELETE CASCADE` deletes a user's applications when the user is deleted. This is a **one-to-many** relationship: one user, many applications.
- **UNIQUE** (`email`): no two users can share an email.
- **NOT NULL**: the value is required.
- **CHECK** (`status IN (...)`): the database rejects any other status.
- **DEFAULT**: the value used if none is given.

Why enforce rules in the database if the backend already validates? **Defence in depth.** If a future bug skips validation, the database still refuses bad data.

### The four SQL statements (CRUD)
```sql
INSERT INTO applications (user_id, company, role) VALUES (?, ?, ?);    -- Create
SELECT * FROM applications WHERE user_id = ? ORDER BY updated_at DESC; -- Read
UPDATE applications SET status = ? WHERE id = ? AND user_id = ?;       -- Update
DELETE FROM applications WHERE id = ? AND user_id = ?;                 -- Delete
```
Plus `GROUP BY` for counting per category (see `/stats`):
```sql
SELECT status, COUNT(*) AS count FROM applications WHERE user_id = ? GROUP BY status;
```

### Parameterised queries: the `?`
Values are passed separately from the SQL text. The database treats them as data, never as code. Compare:
```js
// ❌ DANGEROUS: a company named  x'); DROP TABLE users; --  would destroy your data
db.exec(`INSERT INTO applications (company) VALUES ('${company}')`);
// ✅ SAFE
db.prepare('INSERT INTO applications (company) VALUES (?)').run(company);
```
That attack is called **SQL injection**. It's a very common interview question.

### Indexes
`CREATE INDEX idx_applications_user_id ON applications(user_id)` works like a book's index. Without it, finding one user's applications means scanning every row. With it, the lookup is near-instant even with millions of rows.

### Migrations
📄 `server/src/db/database.js`

Your database structure will change over time (new columns, new tables). Migrations are numbered SQL files that run **once, in order**, on every machine. The `schema_migrations` table remembers which ones have run.

**Golden rule:** never edit a migration that has already run. Add a new one (`003_...sql`). You'll do this in the exercises.

### Peek inside the database
Install the free "SQLite Viewer" extension in VS Code and open `server/data/hiretide.db`, or use [DB Browser for SQLite](https://sqlitebrowser.org). Look at your tables. Notice `password_hash` is unreadable gibberish. That's bcrypt doing its job.

---

## 5. Frontend fundamentals

### Components and JSX
📄 `client/src/components/StatusBadge.jsx`

A **component** is a function that returns UI. JSX looks like HTML but lives inside JavaScript:
```jsx
export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{statusLabel(status)}</span>;
}
```
- `{ status }` are **props**: inputs passed by the parent: `<StatusBadge status="offer" />`
- `{...}` inside JSX = "run this JavaScript"
- `className` instead of `class` (because `class` is a reserved word in JS)

Small reusable components (`Field`, `StatusBadge`, `MatchScore`) avoid copy-pasting UI.

### State: `useState`
```jsx
const [applications, setApplications] = useState(null);
```
**State** is data that changes over time. When you call `setApplications(newList)`, React **re-renders** the component with the new value. Never change state directly (`applications.push(x)` is wrong). Always create a new value and call the setter.

### Side effects: `useEffect`
📄 `client/src/pages/DashboardPage.jsx`
```jsx
useEffect(() => {
  api.getStats().then(setStats).catch(setError);
}, []);
```
Code that reaches "outside" React (fetching data, timers) goes in `useEffect`. The array at the end is the **dependency list**:
- `[]` → run once when the page opens
- `[status, search]` → run again whenever these change (see `ApplicationsPage.jsx`)
- The function returned from an effect is **cleanup** (see the debounce `clearTimeout`)

### The loading → error → data pattern
Almost every page does this:
```jsx
if (error) return <div className="alert alert-error">{error.message}</div>;
if (!stats) return <div className="page-loading">Loading…</div>;
return ( ...the real page... );
```

### Routing
📄 `client/src/App.jsx`

React Router maps URLs to pages without reloading the browser. This is called a **SPA** (single-page application).
- `/applications/:id` → `useParams()` gives you `id`
- `useNavigate()` lets code change the page
- `useSearchParams()` reads `?status=interview`. The filter lives in the URL so refresh and back button work.

### Shared state: Context
📄 `client/src/AuthContext.jsx`

The logged-in user is needed everywhere (navbar, protected pages). Instead of passing it through every component, **Context** makes it available to any component via `useAuth()`.

### How login state works
1. Login → server returns a **token** → saved in `localStorage` (survives refresh).
2. Every API call attaches it: `Authorization: Bearer <token>`.
3. On page load, `AuthContext` calls `/api/auth/me` to check the saved token is still valid.
4. If any request returns 401, `api.js` calls the logout handler.
5. `ProtectedRoute` sends logged-out users to `/login`. Remember that this is only for user experience: the **real** protection is `requireAuth` on the backend.

---

## 6. Security fundamentals

Interviewers love these. Know where each one is in the code:

| Threat | Protection | Where |
|---|---|---|
| Stolen database reveals passwords | bcrypt one-way hashing | `auth.routes.js` |
| Fake login tokens | JWT signed with a secret | `middleware/auth.js` |
| Seeing other users' data | `AND user_id = ?` on every query, 404 for others' ids | `applications.routes.js` |
| SQL injection | Parameterised queries (`?`) | every route |
| Bad or malicious input | Zod validation + DB constraints | `validate.js`, migrations |
| Leaked internal details | Generic 500 message; details only in server logs | `errorHandler.js` |
| Secrets on GitHub | `.env` + `.gitignore` | `config.js` |
| Discovering registered emails | Same error for wrong email and wrong password | `/login` |
| Huge requests | `express.json({ limit: '200kb' })`, max lengths | `app.js`, schemas |

**Known gaps (good to mention honestly, and good exercises):** no rate limiting on login (brute force), tokens kept in localStorage (readable by any script on the page if an XSS bug existed), no email verification.

---

## 7. Debugging: a toolkit

### The method (use it every time)
1. **Reproduce:** make the bug happen reliably. Write down the exact steps.
2. **Locate:** which layer is it in? Frontend, network, backend, or database?
3. **Understand:** find the root cause, not just the symptom.
4. **Fix:** make the smallest change that fixes the cause.
5. **Prevent:** add a test that would have caught it.
6. **Record:** add an entry to `BUG_LOG.md`.

### Step 2 is where beginners get stuck. Use the Network tab to split the problem in half.
Open DevTools (F12) → Network, do the action, click the request:
- **No request at all?** → Frontend bug (button handler, form submit). Check the **Console** tab for red errors.
- **Request sent, but with wrong data?** (check Payload) → Frontend bug in what's being sent.
- **Right data, 4xx response?** → Read the response body. It says what's wrong.
- **500 response?** → Backend bug. Look at the **server terminal** for the stack trace.
- **200 with correct data, but the screen is wrong?** → Frontend bug in rendering or state.

### Reading a stack trace
```
TypeError: Cannot read properties of undefined (reading 'trim')
    at file:///.../server/src/routes/applications.routes.js:231:28
    at ...
```
Read the **first line** (what went wrong), then the **first line that points to YOUR file** (where). Here: line 231 of `applications.routes.js` called `.trim()` on something `undefined`.

### Tools
- **`console.log`:** print variables. Label them: `console.log('form before submit', form)`.
- **Debugger:** in VS Code, open the Run and Debug panel → "JavaScript Debug Terminal" → run `npm run dev` there. Click left of a line number to set a **breakpoint**. Execution pauses there and you can inspect every variable. In the browser, use DevTools → Sources, or write `debugger;` in your code.
- **Server log:** every request prints `METHOD URL STATUS TIME`. Is the request even reaching the server?
- **Test the API directly:** use the VS Code "Thunder Client" extension, Postman or `curl` to call the backend without the frontend. This tells you whether the bug is in the frontend or backend.
- **Inspect the database:** is the data actually saved the way you think?
- **`git diff` / `git stash`:** "it worked yesterday" → see exactly what changed.

### Common errors and what they usually mean
| Error | Usual cause |
|---|---|
| `Cannot reach the server` (in the app) | Backend not running, or crashed. Check terminal 1 |
| `EADDRINUSE: address already in use :::4000` | Server already running in another terminal. Close it |
| `Cannot read properties of undefined (reading 'x')` | A variable is `undefined`: data not loaded yet, or a wrong name |
| `401 Please log in` | Token missing or expired. Log out and back in |
| `Cannot find module` | Missing `npm install`, or a typo in an import path (note the `.js` extension) |
| `Objects are not valid as a React child` | You tried to render an object, e.g. `{error}` instead of `{error.message}` |
| `SQLITE_CONSTRAINT` | Data broke a DB rule (UNIQUE, NOT NULL, CHECK, FOREIGN KEY) |

---

## 8. Testing

📄 `server/tests/`

Run `npm test` in `server/`. 21 tests check the API in seconds.

- **Unit tests** (`matcher.test.js`) test one function in isolation.
- **Integration tests** (`auth.test.js`, `applications.test.js`) send real HTTP requests to the app using `supertest`, with a fresh **in-memory database** per test, so your real data is never touched.

Anatomy of a test:
```js
test('company and role are required', async () => {
  const { api } = await setup();                                     // Arrange
  const res = await api.post('/api/applications', { company: ' ' }); // Act
  assert.equal(res.status, 400);                                     // Assert
});
```

**Why tests matter for "maintain":** when you change code later, tests tell you in seconds if you broke something that used to work. That's called a **regression**. CI (`.github/workflows/ci.yml`) runs them automatically on every push.

**Test-first bug fixing:** when you find a bug, first write a test that fails because of it, then fix the code until the test passes.

---

## 9. Maintaining software

Building is day one. Most of a developer's job is keeping software working as it changes. Evidence that you can maintain:

- **Migrations** for every database change (never edit old ones).
- **CHANGELOG.md:** what changed in each version, written for humans.
- **Semantic versioning:** `MAJOR.MINOR.PATCH`. Bug fix → 1.0.**1**. New feature → 1.**1**.0. Breaking change → **2**.0.0.
- **BUG_LOG.md:** symptom, root cause, fix and prevention for every real bug.
- **Small commits with clear messages:** `fix: show follow-ups due today on dashboard` beats `changes`.
- **Tests + CI:** nothing merges if tests fail.
- **Dependency updates:** `npm outdated` shows old packages, `npm audit` shows security issues. Update, run the tests, commit.
- **Graceful failure:** the AI fallback is a good example. Plan for things outside your control to break.
- **Real users:** share it with classmates during placement season. Their bug reports become your BUG_LOG and CHANGELOG, which make great interview stories.

---

## 10. Git basics

```bash
git status                      # what changed?
git diff                        # show the exact changes
git add .                       # stage all changes
git commit -m "feat: add salary field"   # save a snapshot
git log --oneline               # history
git restore .                   # throw away uncommitted changes (careful!)
git checkout -b feature/salary  # new branch for a feature
git push                        # upload to GitHub
```
**Habit:** commit small and often, one idea per commit. Your GitHub history is evidence that *you* built and maintained this over time.

Commit message prefixes worth using: `feat:` (new feature), `fix:` (bug fix), `test:`, `docs:`, `refactor:` (cleanup with no behaviour change).

---

## 11. A 4-week study plan

About 2 hours a day on this project, plus DSA practice separately.

**Week 1: Run it and read it**
- Day 1: Install tools, run the app, create data, run tests. Push to GitHub.
- Day 2: Section 2 of this guide. Trace "add application" with the Network tab open.
- Day 3: Backend: `app.js`, middleware, `auth.routes.js`. Log in via Thunder Client/Postman.
- Day 4: `applications.routes.js` line by line. Write down what each route does.
- Day 5: Database: open the .db file, write 5 SQL queries yourself.
- Day 6–7: Frontend: `main.jsx` → `App.jsx` → `api.js` → each page. Change some text and styles.

**Week 2: Debug**
- Plant and solve practice bugs #1–5 (`EXERCISES.md` Level 2). Log each one in `BUG_LOG.md`.

**Week 3: Build features yourself**
- EXERCISES Level 3: salary field (migration + API + UI + test), sorting, interview rounds.

**Week 4: Maintain and ship**
- Deploy to Render. Share with 5 classmates. Fix what they report. Release v1.1.0 with a CHANGELOG entry.

**Use your AI tutor well:** ask *"explain this line"*, *"why does this error happen?"*, *"give me a hint, not the answer"*. Avoid *"write this feature for me"*, or you won't be able to do it in an interview.

---

## 12. Interview questions you should be able to answer

Practise answering these out loud, pointing at your code:

1. Walk me through what happens when a user adds an application. *(Section 2)*
2. How does authentication work? Where is the password stored? What is in a JWT?
3. How do you stop user A from seeing user B's data?
4. What is SQL injection, and how does your code prevent it?
5. Why validate on the backend if the frontend already has required fields?
6. Explain your database schema. Why a foreign key? Why an index?
7. What is a migration? How would you add a "salary" column?
8. What's the difference between PUT and PATCH? 401 and 404? 400 and 500?
9. What does `useEffect` do? What happens if you get the dependency array wrong?
10. How does the resume matcher work? Why the keyword fallback?
11. Tell me about a bug you found and how you fixed it. *(Your BUG_LOG)*
12. What would you change to support 100,000 users? *(Ideas: PostgreSQL, pagination, caching, rate limiting, background jobs for AI calls)*
13. What are the weaknesses of your app? *(Section 6: known gaps. Admitting limits shows maturity.)*

14. How does the drag-and-drop board update the server? What happens if the request fails? *(Section 13)*
15. How does dark mode work without a white flash? *(Section 13)*

---

## 13. The interactive UI: how each feature works

The redesign added features that interviewers find impressive *if you can explain them*. Each one teaches a real frontend concept. The look itself is explained in `DESIGN.md`.

### Theming with CSS variables
📄 `client/src/styles.css` (top), `ThemeContext.jsx`, `index.html`

Every colour is a variable (`var(--ink)`, `var(--surface)` …) defined twice: once under `:root` and again under `:root[data-theme='dark']`. Switching theme only changes `data-theme` on the `<html>` tag. The browser recalculates every colour by itself.

**Why the small script in `index.html`?** React loads *after* the page first paints. If React chose the theme, dark-mode users would see a white flash first. The inline script runs before the first paint: saved choice → OS preference → light.

### Drag and drop + optimistic updates
📄 `components/BoardView.jsx`, `moveApplication` in `pages/ApplicationsPage.jsx`

The browser has a built-in drag-and-drop API:
- The card: `draggable`, and `onDragStart` stores the application id in `event.dataTransfer`.
- The lane: `onDragOver` must call `event.preventDefault()`, or the browser refuses the drop. Then `onDrop` reads the id back.

`moveApplication` uses an **optimistic update**:
1. Move the card on screen **immediately** (feels instant).
2. Send the `PATCH` to the server.
3. If it fails, **move it back** and show an error toast.
4. If it works, show a toast with **Undo**, which simply moves it back with another PATCH.

The trade-off: the UI might briefly show something the server rejects, which is why step 3 (rollback) is essential. Try it: stop the backend, drag a card, and watch it jump back.

**Keyboard access:** cards have `tabIndex={0}` so Tab can reach them, and `onKeyDown` handles ← → and Enter. Drag-and-drop alone would lock out keyboard and screen-reader users.

### Global keyboard shortcut (Ctrl+K)
📄 `components/Layout.jsx`, `components/CommandPalette.jsx`

`Layout` adds a `keydown` listener to `window` in a `useEffect`, and **removes it in the cleanup function**. Without the cleanup, every re-mount would add another listener, and one key press would toggle the palette twice. This is a classic bug, so try deleting the cleanup and watch what happens.

The palette filters a combined list (pages + your applications) with `useMemo`, so it only recalculates when the query or list changes. Arrow keys move `active`, Enter navigates, Esc closes. `aria-activedescendant` tells screen readers which option is highlighted.

### Toasts via Context
📄 `ToastContext.jsx`

Any component calls `toast.show('Saved')` without passing anything through props. The provider keeps a list of toasts in state and a timer per toast (in a `useRef`, because changing timers shouldn't cause re-renders). `aria-live="polite"` makes screen readers announce them.

### Animated match dial
📄 `components/MatchDial.jsx`

An SVG circle with `stroke-dasharray` = the circumference and `stroke-dashoffset` = how much is *not* filled. CSS `transition` animates the offset. The component renders 0 first, then sets the real value on the next animation frame. Otherwise there'd be no change for the transition to animate.

### Avoiding stale responses
📄 `ApplicationsPage.jsx` (the `cancelled` flag)

If you type fast, an old search request might come back *after* a newer one and overwrite it. The effect's cleanup sets `cancelled = true`, so late responses from old effects are ignored. This is called a **race condition**.

### Skeleton loaders
📄 `components/Skeleton.jsx`

Grey shapes in the layout of the real content. They make loading feel faster, and stop the page from jumping when data arrives.

### Respecting user settings
The last block in `styles.css` turns animations off when the OS "reduce motion" setting is on. Some people get dizzy or distracted from motion, so this is a real accessibility requirement.
