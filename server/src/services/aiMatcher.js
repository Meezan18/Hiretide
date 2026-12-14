// services/aiMatcher.js
// ---------------------------------------------------------------
// Asks an AI model (Claude, via the Anthropic API) to compare the
// resume and the job description, and to reply in strict JSON.
//
// Only used when ANTHROPIC_API_KEY is set in server/.env.
// Calling an external API teaches you to handle things you don't
// control: slow responses (timeouts), errors, and unexpected output.
// ---------------------------------------------------------------
import config from '../config.js';

const API_URL = 'https://api.anthropic.com/v1/messages';

function buildPrompt(resumeText, jobDescription) {
  return `You are helping a job seeker. Compare the RESUME with the JOB DESCRIPTION.

Reply with ONLY a JSON object, no other text, in exactly this shape:
{
  "score": <integer 0-100, how well the resume fits the job>,
  "matchedSkills": [<skills the job wants that the resume shows>],
  "missingSkills": [<important skills the job wants that the resume lacks>],
  "suggestions": [<2-4 short, specific tips to improve the resume for this job>]
}

RESUME:
"""
${resumeText.slice(0, 15000)}
"""

JOB DESCRIPTION:
"""
${jobDescription.slice(0, 15000)}
"""`;
}

// Check the AI's answer really has the shape we asked for.
// Never trust external data blindly, even from an AI.
function parseResult(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('AI reply did not contain JSON');

  const data = JSON.parse(text.slice(start, end + 1));
  const toList = (value) => (Array.isArray(value) ? value.map(String).slice(0, 20) : []);
  const score = Math.max(0, Math.min(100, Math.round(Number(data.score))));
  if (Number.isNaN(score)) throw new Error('AI reply had no valid score');

  return {
    score,
    matchedSkills: toList(data.matchedSkills),
    missingSkills: toList(data.missingSkills),
    suggestions: toList(data.suggestions),
  };
}

export async function matchWithAi(resumeText, jobDescription) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': config.anthropicApiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.anthropicModel,
      max_tokens: 1000,
      messages: [{ role: 'user', content: buildPrompt(resumeText, jobDescription) }],
    }),
    // Don't let a slow external service hang our server forever
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Anthropic API returned ${response.status}: ${body.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = (data.content || [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  return parseResult(text);
}
