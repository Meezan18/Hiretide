// vite.config.js
// Vite is the tool that runs the React app in development (with
// instant reload) and bundles it for production (`npm run build`).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // PROXY: when React calls fetch('/api/...'), Vite forwards it to the
    // backend on port 4000. The browser thinks everything is on one
    // address, so we don't hit CORS problems during development.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
