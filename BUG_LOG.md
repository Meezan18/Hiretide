# Bug Log

Every real bug found in this project: what happened, why, how it was fixed, and how it's prevented from coming back. This file is evidence that you can debug and maintain software, so keep it honest and keep it updated.

## Template (copy for each new bug)

```markdown
### BUG-00X: <short title>
- **Date:** YYYY-MM-DD
- **Reported by:** me / a user / CI
- **Symptom:** What the user saw. Exact steps to reproduce.
- **Investigation:** How I narrowed it down (Network tab, logs, debugger, test...).
- **Root cause:** The actual mistake in the code, with file and line.
- **Fix:** What I changed, and why that's the right fix.
- **Prevention:** The test I added / the check that now stops this happening again.
- **Commit:** <hash>
```

---

## Entries

### BUG-001: Words like "rest" and "express" counted as skills
- **Date:** 2026-12-12
- **Reported by:** found while testing the matcher with real job descriptions
- **Symptom:** A job description saying *"the rest of the team"* or *"express interest"* showed **REST APIs** or **Express** as required skills, which lowered the match score unfairly.
- **Investigation:** Called `extractSkills()` directly with the sentence and checked which alias matched.
- **Root cause:** `services/skills.js` listed plain English words (`rest`, `express`, `spring`) as aliases.
- **Fix:** Removed the ambiguous aliases and kept the unambiguous forms (`rest api`, `restful`, `express.js`, `spring boot`). Trade-off: a JD that only writes "Express" won't be detected. That's preferable to false matches.
- **Prevention:** *TODO (good exercise):* add a test in `matcher.test.js` asserting `extractSkills('the rest of the team')` does not include `REST APIs`.
- **Commit:** initial version
