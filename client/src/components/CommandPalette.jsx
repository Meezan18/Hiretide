// CommandPalette.jsx
// ---------------------------------------------------------------
// Press Ctrl+K (or Cmd+K on Mac) anywhere to jump to a page or an
// application by typing. Use the arrow keys and Enter, or click.
//
// Concepts: keyboard events, focus management, filtering a list,
// and accessibility roles (dialog, listbox, option).
// ---------------------------------------------------------------
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { statusLabel } from '../constants.js';
import Icon from './Icon.jsx';

const PAGES = [
  { id: 'p-dash', label: 'Dashboard', hint: 'Page', to: '/', icon: 'dashboard' },
  { id: 'p-apps', label: 'Applications', hint: 'Page', to: '/applications', icon: 'applications' },
  { id: 'p-new', label: 'Add application', hint: 'Action', to: '/applications/new', icon: 'plus' },
  { id: 'p-profile', label: 'Profile and resume', hint: 'Page', to: '/profile', icon: 'profile' },
];

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [applications, setApplications] = useState([]);

  // Each time it opens: reset, focus the input, load applications
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
    api.listApplications().then(setApplications).catch(() => setApplications([]));
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const apps = applications.map((a) => ({
      id: `a-${a.id}`,
      label: `${a.company}, ${a.role}`,
      hint: statusLabel(a.status),
      to: `/applications/${a.id}`,
      icon: 'applications',
    }));
    const all = [...PAGES, ...apps];
    if (!q) return all.slice(0, 8);
    return all.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 8);
  }, [query, applications]);

  if (!open) return null;

  function go(item) {
    onClose();
    navigate(item.to);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter' && results[active]) {
      go(results[active]);
    } else if (event.key === 'Escape') {
      onClose();
    }
  }

  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Jump to"
        onMouseDown={(e) => e.stopPropagation()} // clicks inside don't close it
      >
        <div className="palette-search">
          <Icon name="search" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a page or company"
            aria-controls="palette-results"
            aria-activedescendant={results[active]?.id}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="palette-results" id="palette-results" role="listbox">
          {results.length === 0 && <li className="palette-empty">No match for “{query}”</li>}
          {results.map((item, i) => (
            <li
              key={item.id}
              id={item.id}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(item)}
            >
              <Icon name={item.icon} />
              <span className="palette-label">{item.label}</span>
              <span className="palette-hint">{item.hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
