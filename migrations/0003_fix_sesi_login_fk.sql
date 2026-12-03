-- Ensure sesi_login references users(id) cleanly even on databases where 0002 ran earlier
CREATE TABLE IF NOT EXISTS sesi_login_new (
    id_sesi TEXT PRIMARY KEY,
    id_user INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON DELETE CASCADE
);

INSERT OR IGNORE INTO sesi_login_new (id_sesi, id_user, token_hash, expires_at, created_at)
SELECT s.id_sesi, s.id_user, s.token_hash, s.expires_at, s.created_at
FROM sesi_login s
INNER JOIN users u ON u.id = s.id_user;

DROP TABLE IF EXISTS sesi_login;
ALTER TABLE sesi_login_new RENAME TO sesi_login;

CREATE INDEX IF NOT EXISTS idx_sesi_login_user
ON sesi_login(id_user);

CREATE INDEX IF NOT EXISTS idx_sesi_login_expiry
ON sesi_login(expires_at);
