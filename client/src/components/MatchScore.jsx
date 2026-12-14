// MatchScore.jsx - a small pill showing a 0-100 resume match score.
// (The big animated version on the detail page is MatchDial.jsx.)
export default function MatchScore({ score }) {
  if (score === null || score === undefined) return null;
  const level = score >= 70 ? 'high' : score >= 40 ? 'mid' : 'low';
  return (
    <span className={`score score-${level}`} title={`Resume match ${score}%`}>
      {score}%
    </span>
  );
}
