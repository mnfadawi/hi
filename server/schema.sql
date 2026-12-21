-- One small table for everything the server needs to remember.
-- Holds no customer details: only ids, statuses, times, hashed codes and push subscriptions.
CREATE TABLE IF NOT EXISTS kv (
  k   TEXT PRIMARY KEY,
  v   TEXT NOT NULL,
  exp INTEGER NOT NULL DEFAULT 0  -- 0 = never expires; otherwise milliseconds since 1970
);
CREATE INDEX IF NOT EXISTS kv_exp ON kv (exp);
