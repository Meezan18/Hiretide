// ApplicationDetailPage.jsx
// One application: its details, a resume match with an animated
// dial, notes and the job description.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useToast } from '../ToastContext.jsx';
import { STATUSES, formatDate } from '../constants.js';
import StatusBadge from '../components/StatusBadge.jsx';
import MatchDial from '../components/MatchDial.jsx';
import Icon from '../components/Icon.jsx';
import Skeleton from '../components/Skeleton.jsx';

export default function ApplicationDetailPage() {
  const { id } = useParams(); // the :id part of /applications/:id
  const navigate = useNavigate();
  const toast = useToast();

  const [app, setApp] = useState(null);
  const [error, setError] = useState(null);
  const [match, setMatch] = useState(null);
  const [matchError, setMatchError] = useState(null);
  const [matching, setMatching] = useState(false);

  useEffect(() => {
    setApp(null);
    setMatch(null);
    api.getApplication(id).then(setApp).catch(setError);
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Delete your application to ${app.company}? This can't be undone.`)) return;
    try {
      await api.deleteApplication(app.id);
      toast.show(`Deleted ${app.company}`);
      navigate('/applications');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleMatch() {
    setMatching(true);
    setMatchError(null);
    try {
      const result = await api.matchApplication(app.id);
      setMatch(result);
      setApp({ ...app, matchScore: result.score });
    } catch (err) {
      setMatchError(err);
    } finally {
      setMatching(false);
    }
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error.message}</div>
        <Link to="/applications">Back to applications</Link>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="page">
        <Skeleton width={120} height={14} />
        <Skeleton width={320} height={40} className="mt-lg" />
        <Skeleton height={260} radius={14} className="mt-lg" />
      </div>
    );
  }

  const stageIndex = STATUSES.findIndex((s) => s.value === app.status);

  return (
    <div className="page">
      <Link to="/applications" className="back">
        <Icon name="back" /> Applications
      </Link>

      <header className="detail-head">
        <div className="detail-title">
          <h1>{app.company}</h1>
          <p className="detail-role">{app.role}</p>
          <ul className="detail-facts">
            <li>
              <StatusBadge status={app.status} />
            </li>
            {app.location && (
              <li>
                <Icon name="pin" /> {app.location}
              </li>
            )}
            <li>
              <Icon name="calendar" /> Applied {formatDate(app.appliedOn)}
            </li>
            {app.followUpOn && <li>Follow up {formatDate(app.followUpOn)}</li>}
            {app.jobUrl && (
              <li>
                <a href={app.jobUrl} target="_blank" rel="noreferrer">
                  <Icon name="link" /> Job posting
                </a>
              </li>
            )}
          </ul>
        </div>
        <div className="detail-actions">
          <Link className="btn btn-secondary" to={`/applications/${app.id}/edit`}>
            <Icon name="edit" /> Edit
          </Link>
          <button className="btn btn-danger" onClick={handleDelete}>
            <Icon name="trash" /> Delete
          </button>
        </div>
      </header>

      {/* A mini route showing how far this application has travelled */}
      {app.status !== 'rejected' && app.status !== 'wishlist' && (
        <ol className="mini-route" aria-label="Progress">
          {STATUSES.filter((s) => !['wishlist', 'rejected'].includes(s.value)).map((s) => {
            const idx = STATUSES.findIndex((x) => x.value === s.value);
            const state = idx < stageIndex ? 'done' : idx === stageIndex ? 'current' : 'next';
            return (
              <li key={s.value} className={`mini-stop is-${state} ${s.value === 'offer' ? 'is-offer' : ''}`}>
                <span className="mini-dot" aria-hidden="true" />
                {s.label}
              </li>
            );
          })}
        </ol>
      )}

      <div className="detail-grid">
        <section className="panel match-panel">
          <div className="panel-head">
            <h2>Resume match</h2>
            <button className="btn btn-primary btn-sm" onClick={handleMatch} disabled={matching}>
              <Icon name="sparkle" /> {matching ? 'Checking…' : app.matchScore === null ? 'Check match' : 'Check again'}
            </button>
          </div>

          {matchError && (
            <div className="alert alert-error">
              {matchError.message}
              {matchError.message.includes('Profile') && (
                <>
                  {' '}
                  <Link to="/profile">Open Profile</Link>
                </>
              )}
            </div>
          )}

          <div className="match-body">
            <MatchDial score={app.matchScore} />
            <div className="match-summary">
              {!match && app.matchScore === null && (
                <p className="muted">
                  Compare your resume with this job description to see which skills you have and which are missing.
                </p>
              )}
              {!match && app.matchScore !== null && (
                <p className="muted">This is your last saved score. Check again to see the skill breakdown.</p>
              )}
              {match && (
                <p className="match-method">{match.method === 'ai' ? 'Scored by AI' : 'Scored by keyword match'}</p>
              )}
            </div>
          </div>

          {match && <MatchResult match={match} />}
        </section>

        <section className="panel">
          <h2>Notes</h2>
          {app.notes ? <p className="prewrap">{app.notes}</p> : <p className="muted">No notes yet.</p>}
          <h2 className="mt-lg">Job description</h2>
          {app.jobDescription ? (
            <div className="jd prewrap">{app.jobDescription}</div>
          ) : (
            <p className="muted">
              No job description yet. <Link to={`/applications/${app.id}/edit`}>Add one</Link> to check your match.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function MatchResult({ match }) {
  return (
    <div className="match-result">
      {match.note && <p className="alert alert-info">{match.note}</p>}
      <SkillList title="Skills you have" skills={match.matchedSkills} kind="have" />
      <SkillList title="Skills to add or highlight" skills={match.missingSkills} kind="missing" />
      {match.suggestions?.length > 0 && (
        <>
          <h3>Suggestions</h3>
          <ul className="suggestions">
            {match.suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function SkillList({ title, skills, kind }) {
  if (!skills?.length) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul className="skills">
        {skills.map((skill) => (
          <li key={skill} className={`skill skill-${kind}`}>
            {kind === 'have' && <Icon name="check" />}
            {skill}
          </li>
        ))}
      </ul>
    </>
  );
}
