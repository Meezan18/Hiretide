// BoardView.jsx
// ---------------------------------------------------------------
// A Kanban board: one lane per stage. Drag a card to another lane
// to change its status. Keyboard users can focus a card (Tab) and
// press the left / right arrow keys to move it one stage.
//
// Uses the browser's built-in HTML5 drag-and-drop API:
//   draggable + onDragStart  on the card
//   onDragOver + onDrop      on the lane
// ---------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { STATUSES, formatDate } from '../constants.js';
import MatchScore from './MatchScore.jsx';

export default function BoardView({ applications, onMove }) {
  const navigate = useNavigate();
  const [draggingId, setDraggingId] = useState(null);
  const [overLane, setOverLane] = useState(null);

  // Fade the right edge while some lanes are hidden off-screen,
  // so people know they can scroll sideways.
  const boardRef = useRef(null);
  const [canScroll, setCanScroll] = useState(false);
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const check = () => setCanScroll(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    check();
    el.addEventListener('scroll', check);
    window.addEventListener('resize', check);
    return () => {
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  function handleDrop(event, status) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData('text/plain'));
    const app = applications.find((a) => a.id === id);
    setDraggingId(null);
    setOverLane(null);
    if (app && app.status !== status) onMove(app, status);
  }

  function handleKeyDown(event, app) {
    const index = STATUSES.findIndex((s) => s.value === app.status);
    if (event.key === 'ArrowRight' && index < STATUSES.length - 1) {
      event.preventDefault();
      onMove(app, STATUSES[index + 1].value);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      onMove(app, STATUSES[index - 1].value);
    } else if (event.key === 'Enter') {
      navigate(`/applications/${app.id}`);
    }
  }

  return (
    <div className={`board-wrap ${canScroll ? 'can-scroll' : ''}`}>
    <div className="board" ref={boardRef}>
      {STATUSES.map((stage) => {
        const cards = applications.filter((a) => a.status === stage.value);
        return (
          <section
            key={stage.value}
            className={`lane lane-${stage.value} ${overLane === stage.value ? 'is-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault(); // required, or the browser won't allow a drop here
              if (overLane !== stage.value) setOverLane(stage.value);
            }}
            onDragLeave={(e) => {
              // only clear when leaving the lane itself, not moving between its children
              if (!e.currentTarget.contains(e.relatedTarget)) setOverLane(null);
            }}
            onDrop={(e) => handleDrop(e, stage.value)}
            aria-label={`${stage.label}, ${cards.length} applications`}
          >
            <header className="lane-head">
              <span className="lane-dot" aria-hidden="true" />
              <h2>{stage.label}</h2>
              <span className="lane-count">{cards.length}</span>
            </header>

            <div className="lane-cards">
              {cards.map((app) => (
                <article
                  key={app.id}
                  className={`board-card ${draggingId === app.id ? 'is-dragging' : ''}`}
                  draggable
                  tabIndex={0}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', String(app.id));
                    e.dataTransfer.effectAllowed = 'move';
                    setDraggingId(app.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverLane(null);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, app)}
                  aria-label={`${app.company}, ${app.role}. Press left or right arrow to move stage, Enter to open.`}
                >
                  <div className="board-card-top">
                    <Link to={`/applications/${app.id}`} draggable={false} className="board-card-company" tabIndex={-1}>
                      {app.company}
                    </Link>
                    <MatchScore score={app.matchScore} />
                  </div>
                  <p className="board-card-role">{app.role}</p>
                  {(app.location || app.followUpOn) && (
                    <p className="board-card-meta">
                      {app.location && <span>{app.location}</span>}
                      {app.followUpOn && <span>Follow up {formatDate(app.followUpOn)}</span>}
                    </p>
                  )}
                </article>
              ))}
              {cards.length === 0 && <p className="lane-empty">Drop a card here</p>}
            </div>
          </section>
        );
      })}
    </div>
    </div>
  );
}
