PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS players (
  uuid TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  discord_id TEXT UNIQUE,
  discord_username TEXT,
  overall_level INTEGER NOT NULL DEFAULT 1,
  overall_xp INTEGER NOT NULL DEFAULT 0,
  overall_rank_key TEXT,
  overall_rank_name TEXT,
  first_joined INTEGER,
  last_seen INTEGER,
  is_public INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS player_skills (
  uuid TEXT NOT NULL,
  skill_key TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  rank_key TEXT,
  rank_name TEXT,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (uuid, skill_key),
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS mastery_unlocks (
  uuid TEXT NOT NULL,
  skill_key TEXT NOT NULL,
  mastery_key TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  reward_status TEXT NOT NULL DEFAULT 'status_unmapped',
  PRIMARY KEY (uuid, skill_key, mastery_key),
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS achievements (
  uuid TEXT NOT NULL,
  achievement_key TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY (uuid, achievement_key),
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS player_prayer (
  uuid TEXT PRIMARY KEY,
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  unlocked_prayers_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS player_equipment (
  uuid TEXT NOT NULL,
  slot_key TEXT NOT NULL,
  item_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  rarity TEXT,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (uuid, slot_key),
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS player_accessories (
  uuid TEXT NOT NULL,
  slot_key TEXT NOT NULL,
  item_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  rarity TEXT,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (uuid, slot_key),
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bridge_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  plugin_version TEXT,
  last_seen INTEGER,
  last_sync INTEGER,
  synced_players INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS link_codes (
  code_hash TEXT PRIMARY KEY,
  uuid TEXT NOT NULL,
  username TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used_at INTEGER,
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  uuid TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (uuid) REFERENCES players(uuid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_players_leaderboard ON players(is_public, overall_level DESC, overall_xp DESC);
CREATE INDEX IF NOT EXISTS idx_player_skills_leaderboard ON player_skills(skill_key, level DESC, xp DESC);
CREATE INDEX IF NOT EXISTS idx_link_codes_expiry ON link_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_players_rank ON players(is_public, overall_rank_key);
