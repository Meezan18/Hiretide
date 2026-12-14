// services/matcher.js
// ---------------------------------------------------------------
// Compares your resume with a job description and returns:
//   { score, matchedSkills, missingSkills, extraSkills, suggestions, method }
//
// Two ways to do it:
//   1. keyword matcher  - free, offline, predictable, easy to test
//   2. AI matcher       - smarter, needs ANTHROPIC_API_KEY in .env
//
// If the AI is not configured or fails, we FALL BACK to keywords,
// so the feature always works. Designing for failure like this is
// a big part of "maintaining" real software.
//
// This file has no Express or database code, just plain functions.
// That separation ("services") makes it easy to test on its own.
// ---------------------------------------------------------------
import config from '../config.js';
import { SKILLS } from './skills.js';
import { matchWithAi } from './aiMatcher.js';

// Escape characters that have special meaning in regular expressions,
// so "c++" or ".net" are matched literally.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Pre-build one regex per skill. The (?<![a-z0-9]) and (?![a-z0-9])
// parts are "word boundaries" that also work for c++ and .net:
// "java" must NOT match inside "javascript", "sql" not inside "mysql".
const SKILL_PATTERNS = SKILLS.map((skill) => ({
  name: skill.name,
  regex: new RegExp(
    `(?<![a-z0-9])(?:${skill.aliases.map(escapeRegex).join('|')})(?![a-z0-9+#])`,
    'i',
  ),
}));

/** Return the names of all known skills that appear in `text`. */
export function extractSkills(text) {
  const found = [];
  for (const { name, regex } of SKILL_PATTERNS) {
    if (regex.test(text)) found.push(name);
  }
  return found;
}

/** Pure keyword comparison. Same input always gives the same output. */
export function keywordMatch(resumeText, jobDescription) {
  const required = extractSkills(jobDescription);
  const have = new Set(extractSkills(resumeText));

  const matchedSkills = required.filter((s) => have.has(s));
  const missingSkills = required.filter((s) => !have.has(s));
  const extraSkills = [...have].filter((s) => !required.includes(s));

  // No recognisable skills in the job description -> can't score it
  const score = required.length === 0 ? 0 : Math.round((matchedSkills.length / required.length) * 100);

  const suggestions = [];
  if (required.length === 0) {
    suggestions.push('No known skills found in the job description. Try pasting the full "Requirements" section.');
  } else if (missingSkills.length > 0) {
    suggestions.push(
      `If you have experience with ${missingSkills.slice(0, 3).join(', ')}, mention it clearly in your resume.`,
    );
  }
  if (score >= 70) suggestions.push('Strong match - apply soon and tailor your summary to this role.');
  else if (score >= 40) suggestions.push('Decent match - highlight the matched skills near the top of your resume.');

  return { score, matchedSkills, missingSkills, extraSkills, suggestions, method: 'keyword' };
}

/**
 * Main entry point used by the route.
 * @param {{ useAi?: boolean }} options
 */
export async function matchResume(resumeText, jobDescription, { useAi = true } = {}) {
  const keyword = keywordMatch(resumeText, jobDescription);

  if (!useAi || !config.anthropicApiKey) {
    return keyword;
  }

  try {
    const ai = await matchWithAi(resumeText, jobDescription);
    return { ...ai, extraSkills: keyword.extraSkills, method: 'ai' };
  } catch (err) {
    // Log for the developer, keep working for the user
    console.error('[matcher] AI match failed, using keyword match instead:', err.message);
    return { ...keyword, note: 'AI matching is unavailable right now, so this is a keyword-based score.' };
  }
}
