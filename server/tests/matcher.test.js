// tests/matcher.test.js
// The matcher is a plain function, so it can be tested without
// starting a server or a database. These are "unit tests".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractSkills, keywordMatch } from '../src/services/matcher.js';

test('finds skills regardless of capitalisation and spelling variants', () => {
  const skills = extractSkills('Experience with ReactJS, nodejs and Postgres');
  assert.ok(skills.includes('React'));
  assert.ok(skills.includes('Node.js'));
  assert.ok(skills.includes('PostgreSQL'));
});

test('"java" does not match inside "javascript"', () => {
  const skills = extractSkills('Strong JavaScript skills');
  assert.ok(skills.includes('JavaScript'));
  assert.ok(!skills.includes('Java'));
});

test('"sql" does not match inside "mysql"', () => {
  const skills = extractSkills('We use MySQL');
  assert.ok(skills.includes('MySQL'));
  assert.ok(!skills.includes('SQL'));
});

test('handles skills with symbols like C++ and C#', () => {
  const skills = extractSkills('Knowledge of C++ or C# preferred');
  assert.ok(skills.includes('C++'));
  assert.ok(skills.includes('C#'));
});

test('score is the percentage of required skills you have', () => {
  const result = keywordMatch('I know Python and Django', 'Need Python, Django, Docker and AWS');
  assert.equal(result.score, 50);
  assert.deepEqual(result.missingSkills.sort(), ['AWS', 'Docker']);
});

test('job description with no known skills scores 0 with a helpful suggestion', () => {
  const result = keywordMatch('React developer', 'Great team, free snacks!');
  assert.equal(result.score, 0);
  assert.match(result.suggestions[0], /No known skills/);
});
