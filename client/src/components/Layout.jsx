// Layout.jsx
// The frame around every logged-in page: a sidebar on desktop
// (a bottom tab bar on phones) and the page itself in <Outlet />.
// It also owns the Ctrl+K shortcut for the command palette.
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useTheme } from '../ThemeContext.jsx';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import CommandPalette from './CommandPalette.jsx';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global keyboard shortcut. The cleanup function removes the
  // listener when Layout unmounts, so we never add it twice.
  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="shell">
      <aside className="sidebar">
        <NavLink to="/" className="sidebar-logo" aria-label="Hiretide home">
          <Logo size={28} />
        </NavLink>

        <button className="jump" onClick={() => setPaletteOpen(true)}>
          <Icon name="search" />
          <span>Jump to</span>
          <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>

        <nav className="sidebar-nav" aria-label="Main">
          <NavLink to="/" end>
            <Icon name="dashboard" /> <span>Dashboard</span>
          </NavLink>
          <NavLink to="/applications">
            <Icon name="applications" /> <span>Applications</span>
          </NavLink>
          <NavLink to="/applications/new" className="nav-add">
            <Icon name="plus" /> <span>Add</span>
          </NavLink>
          <NavLink to="/profile">
            <Icon name="profile" /> <span>Profile</span>
          </NavLink>
        </nav>

        <div className="sidebar-foot">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
          <div className="me">
            <span className="avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="me-text">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </span>
            <button className="icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </aside>

      <main className="main" id="main">
        <Outlet />
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
