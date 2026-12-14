-- 001: users table
-- Each person who signs up gets one row here.

CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,   -- unique number for each user
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,             -- UNIQUE: two users can't share an email
  password_hash TEXT    NOT NULL,                    -- NEVER store the real password
  resume_text   TEXT    NOT NULL DEFAULT '',         -- pasted resume, used for matching
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);
