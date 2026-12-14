#!/usr/bin/env node
// practice-bugs/bug.mjs
// ---------------------------------------------------------------
// Plants a realistic bug in the project so you can practise
// debugging. The bugs are stored encoded in bugs.json so you can't
// accidentally see the answer.
//
//   node practice-bugs/bug.mjs list        show the bugs and their symptoms
//   node practice-bugs/bug.mjs start 1     plant bug #1
//   node practice-bugs/bug.mjs reveal 1    show the answer (only when stuck!)
//
// To remove a planted bug and get back to clean code:
//   git restore .
// ---------------------------------------------------------------
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const bugs = JSON.parse(fs.readFileSync(path.join(here, 'bugs.json'), 'utf8'));

const SYMPTOMS = {
  1: 'You set a follow-up date for TODAY on an application, but it does not appear under "Follow-ups due" on the dashboard. It only shows up the next day. All tests pass.',
  2: 'SECURITY: a friend created her own account, typed /applications/1 in the address bar, and could see YOUR application. One test fails.',
  3: 'On the Applications page, moving one application to another stage (dragging on the Board, or the dropdown in the Table) makes EVERY card show the same company until you refresh the page. All tests pass.',
  4: 'Logging in shows "Invalid input: expected string, received undefined" under the email field, even with a correct email. Every form behaves as if it were sent empty. All tests pass.',
  5: 'Matching a job description that only asks for JavaScript says you "have" Java (or are "missing" Java). One test fails.',
};

const [command, id] = process.argv.slice(2);

function decode(n) {
  if (!bugs[n]) {
    console.error(`No bug #${n}. Run: node practice-bugs/bug.mjs list`);
    process.exit(1);
  }
  return Buffer.from(bugs[n], 'base64').toString('utf8');
}

if (command === 'list' || !command) {
  console.log('\nPractice bugs - plant one, reproduce it, find the cause, fix it, add a test, log it in BUG_LOG.md\n');
  for (const [n, symptom] of Object.entries(SYMPTOMS)) console.log(`  #${n}  ${symptom}\n`);
  console.log('Start one with:  node practice-bugs/bug.mjs start 1\n');
} else if (command === 'start') {
  const status = execSync('git status --porcelain', { cwd: root, encoding: 'utf8' });
  if (status.trim()) {
    console.error('You have uncommitted changes. Commit them first (git add . && git commit -m "...")');
    console.error('so you can always get back to clean code with: git restore .');
    process.exit(1);
  }
  const file = path.join(os.tmpdir(), `hiretide-bug-${id}.patch`);
  fs.writeFileSync(file, decode(id));
  execSync(`git apply "${file}"`, { cwd: root, stdio: 'inherit' });
  fs.unlinkSync(file);
  console.log(`\nBug #${id} planted.\n\nSymptom: ${SYMPTOMS[id]}\n`);
  console.log('Restart the server / refresh the browser, reproduce the problem, then hunt it down.');
  console.log('Tip: resist running `git diff` - that shows the answer. Debug like it is real.\n');
} else if (command === 'reveal') {
  console.log(decode(id));
} else {
  console.log('Usage: node practice-bugs/bug.mjs [list | start <n> | reveal <n>]');
}
