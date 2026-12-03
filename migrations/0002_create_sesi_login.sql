
CREATE TABLE IF NOT EXISTS sesi_login (
    id_sesi TEXT PRIMARY KEY,
    id_user INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sesi_login_user
ON sesi_login(id_user);

CREATE INDEX IF NOT EXISTS idx_sesi_login_expiry
ON sesi_login(expires_at);
