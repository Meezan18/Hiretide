// ThemeContext.jsx
// ---------------------------------------------------------------
// Light / dark mode. The theme is stored as data-theme="dark" on
// the <html> element, and styles.css swaps its colour variables
// based on that attribute. So switching theme = changing ONE
// attribute; every colour in the app updates by itself.
// ---------------------------------------------------------------
import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'hiretide_theme';
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // index.html already picked the starting theme, so read it from there
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // localStorage can throw (private mode, blocked storage), so guard it
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* not saved - the app still works */
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
