// index.js
// ---------------------------------------------------------------
// The starting point of the backend. `npm run dev` runs this file.
// It opens the database, builds the app and starts listening.
// ---------------------------------------------------------------
import config from './config.js';
import { openDatabase } from './db/database.js';
import { createApp } from './app.js';

const db = openDatabase(config.dbPath);
const app = createApp({ db });

app.listen(config.port, () => {
  console.log(`API running at http://localhost:${config.port}  (env: ${config.nodeEnv})`);
  console.log(
    config.anthropicApiKey
      ? `[matcher] AI matching ON (model: ${config.anthropicModel})`
      : '[matcher] AI matching OFF - using keyword matcher (set ANTHROPIC_API_KEY to enable)',
  );
});
