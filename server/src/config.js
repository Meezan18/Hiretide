// config.js
// ---------------------------------------------------------------
// One place that reads settings from environment variables.
// Environment variables let the SAME code behave differently on
// your laptop vs. on a server, without changing the code.
// ---------------------------------------------------------------
import dotenv from 'dotenv';

// Reads the .env file (if it exists) into process.env
dotenv.config({ quiet: true });

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  dbPath: process.env.DB_PATH || './data/hiretide.db',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: '7d',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
};

// Fail fast: never run in production with the default secret.
// Anyone who knows the default could forge login tokens.
if (config.nodeEnv === 'production' && config.jwtSecret === 'dev-only-secret-change-me') {
  throw new Error('JWT_SECRET must be set in production');
}

export default config;
