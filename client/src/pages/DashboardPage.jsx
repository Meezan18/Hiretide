// DashboardPage.jsx
// Pattern used on most pages:
//   1. state for data and error
//   2. useEffect fetches data when the page opens
//   3. render: error -> loading skeleton -> the data
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { formatDate } from '../constants.js';
import RouteTrack from '../components/RouteTrack.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Skeleton, { SkeletonRows } from '../components/Skeleton.jsx';
import Icon from '../components/Icon.jsx';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getStats().then(setStats).catch(setError);
  }, []);

  const firstName = user.name.split(' ')[0];

  if (error) return <div className="alert alert-error">{error.message}</div>;

  if (!stats) {
    return (
      <div className="page">
        <Skeleton width={280} height={36} />
        <Skeleton height={150} radius={14} className="mt-lg" />
        <SkeletonRows rows={3} />
      </div>
    );
  }

  if (stats.total === 0) {
    return (
      <div className="page">
        <div className="welcome">
          <h1>
            {greeting()}, {firstName}.
          </h1>
          <p>
            Your route is empty. Add a job you've applied to, or one you plan to apply to, and it becomes your first
            stop.
          </p>
          <Link className="btn btn-primary" to="/applications/new">
            <Icon name="plus" /> Add your first application
          </Link>
        </div>
      </div>
    );
  }

  const { byStatus } = stats;
  const active = byStatus.applied + byStatus.online_test + byStatus.interview;
  const dueCount = stats.followUpsDue.length;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            {greeting()}, {firstName}.
          </h1>
          <p className="page-sub">
            {active} {active === 1 ? 'application is' : 'applications are'} in progress
            {dueCount > 0 ? `, and ${dueCount} ${dueCount === 1 ? 'needs' : 'need'} a follow-up.` : '.'}
          </p>
        </div>
        <Link className="btn btn-primary" to="/applications/new">
          <Icon name="plus" /> Add application
        </Link>
      </header>

      <section className="route-panel" aria-labelledby="route-title">
        <h2 id="route-title" className="visually-hidden">
          Your route
        </h2>
        <RouteTrack byStatus={byStatus} />
      </section>

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Follow-ups due</h2>
            {dueCount > 0 && <span className="count-pill">{dueCount}</span>}
          </div>
          {dueCount === 0 ? (
            <p className="muted">
              You're all caught up. Add a follow-up date to an application and it shows up here when it's due.
            </p>
          ) : (
            <ul className="due-list">
              {stats.followUpsDue.map((app) => (
                <li key={app.id}>
                  <Link to={`/applications/${app.id}`} className="due-item">
                    <span className="due-main">
                      <strong>{app.company}</strong>
                      <span>{app.role}</span>
                    </span>
                    <StatusBadge status={app.status} />
                    <span className="due-date">{formatDate(app.followUpOn)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>At a glance</h2>
          <dl className="glance">
            <div>
              <dt>Response rate</dt>
              <dd>{stats.responseRate}%</dd>
              <p>Share of jobs you applied to that moved past the first stage.</p>
            </div>
            <div>
              <dt>Interviews</dt>
              <dd>{byStatus.interview}</dd>
            </div>
            <div>
              <dt>Offers</dt>
              <dd className="glance-offer">{byStatus.offer}</dd>
            </div>
            <div>
              <dt>Tracked in total</dt>
              <dd>{stats.total}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
