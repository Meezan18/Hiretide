# EXERCISES: build, debug, maintain

Doing these is what makes this project *yours*. Each one gives you a real story for interviews. Tick them off as you go, and commit after each one.

Before starting, make sure the project is committed to git (`git status` should say "nothing to commit").

---

## Level 1: Run, read, tweak (warm-up)

- [ ] Run the app and the tests (`README.md` → Getting started).
- [ ] Change the dashboard title from "Dashboard" to "My Job Hunt". Find the file yourself.
- [ ] Change the primary colour in `styles.css` (look for `--primary`). Notice that it updates everywhere.
- [ ] Add `console.log(req.body)` at the start of the create route in `applications.routes.js`. Add an application and find the output. Which terminal is it in, and why?
- [ ] Call `GET /api/applications` from Thunder Client/Postman **without** a token. What status do you get? Now add the token (copy it from DevTools → Application → Local Storage).
- [ ] Open the database file and run: `SELECT company, status FROM applications ORDER BY company;`
- [ ] Break a test on purpose: change `assert.equal(res.status, 201)` to `202`. Run `npm test` and read the failure message. Undo it.

---

## Level 2: Debugging practice (planted bugs)

The `practice-bugs` tool plants a realistic bug in your code. **Don't open `bugs.json` or run `git diff`**. Debug it like a real bug report.

```bash
node practice-bugs/bug.mjs list       # see all symptoms
node practice-bugs/bug.mjs start 1    # plant bug #1
# ... reproduce, investigate, fix ...
git restore .                         # (if you want to give up and reset)
node practice-bugs/bug.mjs reveal 1   # see the answer, only if truly stuck
```

For each bug:
1. **Reproduce** it in the browser or with a test.
2. **Locate** the layer using the Network tab, Console and server log (LEARN.md §7).
3. **Fix** it.
4. **Prevent** it by writing a test that fails with the bug and passes without it. (Bugs 1, 3 and 4 slip past the current tests. Can you write tests that catch them?)
5. **Record** it as an entry in `BUG_LOG.md`.
6. Commit your fix and test, e.g. `fix: ...` and `test: ...`.

| # | Area | Difficulty | Skills |
|---|---|---|---|
| 1 | Backend SQL | ★★☆ | Reading SQL, date comparison, writing a missing test |
| 2 | Backend security | ★☆☆ | Failing test → finding the cause, authorization |
| 3 | Frontend React | ★★☆ | State updates, `.map()`, variable naming |
| 4 | Frontend ↔ backend | ★★★ | Network tab, HTTP headers, middleware |
| 5 | Backend logic | ★★★ | Regular expressions, unit tests |

**Bonus:** ask a friend to change one line anywhere in the code without telling you where, then find it using only the app's behaviour, logs and the debugger.

---

## Level 3: Build features (do them yourself, ask AI only for hints)

Each feature touches several layers. That's what "full stack" means.

### 3.1 Add a salary/CTC field ★★☆ *(do this one first)*
- [ ] Create `server/src/db/migrations/003_add_salary.sql`:
  `ALTER TABLE applications ADD COLUMN salary_lpa REAL;`
- [ ] Restart the server and check the log says the migration ran.
- [ ] Add `salaryLpa` to: the Zod `fields`, `COLUMN_FOR`, the INSERT, `toApplication`.
- [ ] Add the input to `ApplicationFormPage.jsx` (`EMPTY_FORM` + a `<Field>`), and show it on the detail page.
- [ ] Write a test: create with a salary, read it back, and check that a negative salary is rejected.
- [ ] Update `CHANGELOG.md` → release `1.1.0`.

### 3.2 Sorting ★☆☆
- [ ] Add `?sort=company|appliedOn|matchScore` to the list endpoint. **Careful:** never put user input directly into `ORDER BY`. Map it through a whitelist, as `COLUMN_FOR` does.
- [ ] Add a "Sort by" dropdown to the Applications page.

### 3.3 Interview rounds ★★★ (new table + relationship)
- [ ] Migration: `interview_rounds (id, application_id → applications ON DELETE CASCADE, round_name, scheduled_on, result, notes)`.
- [ ] Endpoints: `GET/POST /api/applications/:id/rounds`, `DELETE /api/rounds/:id`. Check ownership through the parent application!
- [ ] UI: a "Rounds" section on the detail page with an add form.
- [ ] Tests, including "another user can't add rounds to my application".

### 3.4 Pagination ★★☆
- [ ] `?page=1&pageSize=20` using `LIMIT ? OFFSET ?`. Return `{ items, total, page, pageSize }`.
- [ ] Previous/Next buttons. (This changes the API response shape. What else must you update? That's a breaking change, so think about versioning.)

### 3.5 Export to CSV ★☆☆
- [ ] `GET /api/applications/export.csv` with the header `Content-Type: text/csv`.
- [ ] Handle commas and quotes inside notes correctly.

### 3.6 Change password ★★☆
- [ ] `PUT /api/auth/password { currentPassword, newPassword }`. Verify the current password first.

### 3.7 Rate-limit login ★★☆ (security)
- [ ] Install `express-rate-limit`. Allow at most 10 login attempts per 15 minutes per IP. Return 429.
- [ ] Make sure tests still pass. You may need to disable it in tests. Why?

### 3.8 Nicer delete confirmation ★☆☆
- [ ] Replace `window.confirm` with your own modal component.

### 3.9 UI exercises ★★☆
- [ ] Stop the backend, then drag a card on the board. Explain what happens and why (LEARN.md §13).
- [ ] Delete the cleanup function in `Layout.jsx`'s keyboard `useEffect`. What breaks? Put it back.
- [ ] Add a "Delete" option with Undo: soft-delete on the server (an `archived_at` column via migration 004) so Undo can restore it.
- [ ] Make the command palette trap focus: Tab should cycle inside it while it's open.
- [ ] Add a third theme (for example high contrast) using only new CSS variable values.
- [ ] Show a small celebration when a card is dropped in the Offer lane. Keep it short, and turn it off when the reduce-motion setting is on.

---

## Level 4: Maintain and ship

- [ ] **Deploy** to Render (README → Deploying). Put the live link at the top of your README.
- [ ] **CI:** push to GitHub and check the Actions tab is green. Then push a commit with a failing test and watch it turn red. Fix it.
- [ ] **Real users:** share it with 5+ classmates during placement season. Collect feedback in GitHub Issues. Fix at least 3 issues and release `1.2.0`.
- [ ] **Error monitoring:** add Sentry's free tier to the backend so you see production errors.
- [ ] **Dependency update:** run `npm outdated` and `npm audit`, update one package, run tests, commit `chore: update ...`.
- [ ] **AI matching:** get an Anthropic API key, add it to `.env`, compare AI vs keyword results on 5 real job descriptions. Write what you observe in the README.
- [ ] **Move to PostgreSQL** ★★★: create a free Postgres database (Neon or Supabase), switch the database layer to the `pg` package. The SQL barely changes (`AUTOINCREMENT` → `GENERATED ALWAYS AS IDENTITY`, `?` → `$1`), but every query becomes `async`. This is a serious, realistic maintenance task to talk about in interviews.

---

## When you finish

Update your resume bullet, for example:

> **Hiretide: job application tracker** (React, Node.js, Express, SQL, JWT) | [live link] | [GitHub]
> - Built a full-stack tracker with authentication, per-user data isolation, input validation and a resume-to-job-description match score (keyword engine with AI fallback).
> - Designed an accessible, responsive UI with a keyboard-operable drag-and-drop board (optimistic updates with rollback), a command palette and light/dark themes.
> - Wrote 25+ automated API tests running in GitHub Actions CI. Diagnosed and fixed N bugs, documented in a public bug log.
> - Shipped 3 releases based on feedback from N classmates using it during placement season.
