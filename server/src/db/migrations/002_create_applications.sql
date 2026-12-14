-- 002: applications table
-- One row per job you applied to (or want to apply to).

CREATE TABLE applications (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,

  -- FOREIGN KEY: every application belongs to a user.
  -- ON DELETE CASCADE: if the user is deleted, their applications go too.
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  company         TEXT    NOT NULL,
  role            TEXT    NOT NULL,
  job_url         TEXT    NOT NULL DEFAULT '',
  location        TEXT    NOT NULL DEFAULT '',

  -- CHECK: the database itself refuses any status not in this list.
  status          TEXT    NOT NULL DEFAULT 'applied'
                  CHECK (status IN ('wishlist', 'applied', 'online_test', 'interview', 'offer', 'rejected')),

  applied_on      TEXT,              -- 'YYYY-MM-DD' or NULL
  follow_up_on    TEXT,              -- 'YYYY-MM-DD' or NULL
  job_description TEXT    NOT NULL DEFAULT '',
  notes           TEXT    NOT NULL DEFAULT '',
  match_score     INTEGER,           -- 0-100, filled in by the matcher

  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- INDEX: makes "find all applications for user X" fast,
-- like the index at the back of a book.
CREATE INDEX idx_applications_user_id ON applications(user_id);
