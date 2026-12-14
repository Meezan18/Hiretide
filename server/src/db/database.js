// db/database.js
// ---------------------------------------------------------------
// Opens the SQLite database and brings its structure up to date
// by running "migrations".
//
// SQLite stores the whole database in ONE file (data/hiretide.db).
// No separate database server to install, which makes it perfect
// for learning. The SQL you write here works almost unchanged in
// PostgreSQL or MySQL later.
//
// node:sqlite is built into Node.js 22+, so there is nothing to install.
// ---------------------------------------------------------------
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

/**
 * Open (or create) the database and run any migrations not yet applied.
 * @param {string} dbPath  File path, or ':memory:' for a throwaway DB (used by tests)
 * @param {{ silent?: boolean }} options
 */
export function openDatabase(dbPath, { silent = false } = {}) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);

  // SQLite does NOT enforce foreign keys unless you switch them on.
  db.exec('PRAGMA foreign_keys = ON;');

  runMigrations(db, { silent });
  return db;
}

/**
 * A migration is a numbered .sql file that changes the database structure.
 * We record which ones have run in the schema_migrations table, so each
 * migration runs exactly once, in order, on every machine.
 *
 * Rule: NEVER edit a migration that has already run somewhere.
 * To change the structure, add a NEW file (e.g. 003_add_salary.sql).
 */
export function runMigrations(db, { silent = false } = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    db.prepare('SELECT name FROM schema_migrations').all().map((row) => row.name),
  );

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort(); // 001_..., 002_..., 003_... run in order

  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');

    // A transaction makes the migration all-or-nothing:
    // if any statement fails, everything in it is undone.
    db.exec('BEGIN');
    try {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(file);
      db.exec('COMMIT');
      if (!silent) console.log(`[db] applied migration ${file}`);
    } catch (err) {
      db.exec('ROLLBACK');
      throw new Error(`Migration ${file} failed: ${err.message}`);
    }
  }
}
