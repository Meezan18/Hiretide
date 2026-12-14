// main.jsx - the entry point of the React app.
// It finds <div id="root"> in index.html and renders <App /> into it.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// Fonts are bundled with the app (no request to Google at runtime)
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';

import { ThemeProvider } from './ThemeContext.jsx';
import { ToastProvider } from './ToastContext.jsx';
import { AuthProvider } from './AuthContext.jsx';
import App from './App.jsx';
import './styles.css';

// Each Provider shares something with every component inside it:
//   ThemeProvider -> light/dark mode
//   ToastProvider -> pop-up notifications
//   AuthProvider  -> the logged-in user
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
