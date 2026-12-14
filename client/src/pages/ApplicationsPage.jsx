// ApplicationsPage.jsx
// All applications, shown as a drag-and-drop Board or as a Table.
// The search text and status filter live in the URL
// (?status=interview&search=acme), so refresh and Back keep them.
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useToast } from '../ToastContext.jsx';
import { STATUSES, formatDate, statusLabel } from '../constants.js';
import BoardView from '../components/BoardView.jsx';
import MatchScore from '../components/MatchScore.jsx';
import Icon from '../components/Icon.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';

const VIEW_KEY = 'hiretide_view';

function readSavedView() {
  try {
    return localStorage.getItem(VIEW_KEY) === 'table' ? 'table' : 'board';
  } catch {
    return 'board';
  }
}

export default function ApplicationsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';

  // A status filter in the URL (e.g. from the dashboard) opens the table
  const [view, setView] = useState(() => (status ? 'table' : readSavedView()));
  const [applications, setApplications] = useState(null);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState(search);

  // The board always shows every stage, so it ignores the status filter
  const statusFilter = view === 'table' ? status : '';

  useEffect(() => {
    let cancelled = false; // ignore late responses from an older request
    api
      .listApplications({ status: statusFilter, search })
      .then((data) => !cancelled && setApplications(data))
      .catch((err) => !cancelled && setError(err));
    return () => {
      cancelled = true;
    };
  }, [statusFilter, search]);

  // DEBOUNCE: wait until typing pauses for 300ms before searching,
  // instead of calling the API on every key press.
  useEffect(() => {
    const timer = setTimeout(() => updateFilter('search', searchText.trim()), 300);
    return () => clearTimeout(timer);
    // (updateFilter is left out of the dependency list on purpose: we only
    //  want this to run when the typed text changes.)
  }, [searchText]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
  }

  function changeView(next) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* preference not saved - fine */
    }
  }

  // OPTIMISTIC UPDATE: change the screen immediately, then tell the
  // server. If the server says no, put things back and show an error.
  async function moveApplication(app, newStatus, { silent = false } = {}) {
    const previous = app.status;
    setApplications((list) => list.map((a) => (a.id === app.id ? { ...a, status: newStatus } : a)));

    try {
      const updated = await api.updateApplication(app.id, { status: newStatus });
      setApplications((list) =>
        list.map((a) => (a.id === updated.id ? updated : a)).filter((a) => !statusFilter || a.status === statusFilter),
      );
      if (!silent) {
        toast.show(`Moved ${app.company} to ${statusLabel(newStatus)}`, {
          action: { label: 'Undo', onClick: () => moveApplication(updated, previous, { silent: true }) },
        });
      }
    } catch (err) {
      setApplications((list) => list.map((a) => (a.id === app.id ? { ...a, status: previous } : a)));
      toast.error(`Couldn't move ${app.company}: ${err.message}`);
    }
  }

  const loading = !applications && !error;
  const empty = applications && applications.length === 0;

  return (
    <div className="page page-wide">
      <header className="page-head">
        <div>
          <h1>Applications</h1>
          {applications && (
            <p className="page-sub">
              {applications.length} {applications.length === 1 ? 'application' : 'applications'}
              {statusFilter && ` in ${statusLabel(statusFilter)}`}
              {search && ` matching “${search}”`}
            </p>
          )}
        </div>
        <Link className="btn btn-primary" to="/applications/new">
          <Icon name="plus" /> Add application
        </Link>
      </header>

      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input
            type="search"
            placeholder="Search company, role or location"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            aria-label="Search applications"
          />
        </label>

        <div className="segmented" role="group" aria-label="View">
          <button className={view === 'board' ? 'is-on' : ''} onClick={() => changeView('board')} aria-pressed={view === 'board'}>
            <Icon name="board" /> Board
          </button>
          <button className={view === 'table' ? 'is-on' : ''} onClick={() => changeView('table')} aria-pressed={view === 'table'}>
            <Icon name="table" /> Table
          </button>
        </div>
      </div>

      {view === 'table' && (
        <div className="chips" role="group" aria-label="Filter by stage">
          <button className={`chip ${!status ? 'is-on' : ''}`} onClick={() => updateFilter('status', '')}>
            All stages
          </button>
          {STATUSES.map((s) => (
            <button
              key={s.value}
              className={`chip chip-${s.value} ${status === s.value ? 'is-on' : ''}`}
              onClick={() => updateFilter('status', s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {error && <div className="alert alert-error">{error.message}</div>}
      {loading && <SkeletonRows rows={5} />}

      {empty && (
        <div className="empty">
          <p>{statusFilter || search ? 'Nothing matches this filter. Try another stage or clear the search.' : 'No applications yet.'}</p>
          {!statusFilter && !search && (
            <Link className="btn btn-primary" to="/applications/new">
              <Icon name="plus" /> Add application
            </Link>
          )}
        </div>
      )}

      {applications && !empty && view === 'board' && (
        <>
          <p className="board-hint">Drag a card to change its stage. With the keyboard, focus a card and use the left and right arrow keys.</p>
          <BoardView applications={applications} onMove={moveApplication} />
        </>
      )}

      {applications && !empty && view === 'table' && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Company and role</th>
                <th>Stage</th>
                <th>Applied</th>
                <th>Follow up</th>
                <th className="num">Match</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <Link to={`/applications/${app.id}`} className="row-title">
                      {app.company}
                    </Link>
                    <div className="row-sub">
                      {app.role}
                      {app.location && <span className="row-loc">{app.location}</span>}
                    </div>
                  </td>
                  <td>
                    <select
                      className={`stage-select stage-${app.status}`}
                      value={app.status}
                      onChange={(e) => moveApplication(app, e.target.value)}
                      aria-label={`Stage for ${app.company}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="nowrap">{formatDate(app.appliedOn)}</td>
                  <td className="nowrap">{formatDate(app.followUpOn)}</td>
                  <td className="num">{app.matchScore === null ? <span className="muted">–</span> : <MatchScore score={app.matchScore} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
