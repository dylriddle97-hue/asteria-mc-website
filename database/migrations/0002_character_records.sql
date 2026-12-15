ALTER TABLE players ADD COLUMN overall_rank_key TEXT;
ALTER TABLE players ADD COLUMN overall_rank_name TEXT;
ALTER TABLE player_skills ADD COLUMN rank_key TEXT;
ALTER TABLE player_skills ADD COLUMN rank_name TEXT;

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

CREATE INDEX IF NOT EXISTS idx_players_rank ON players(is_public, overall_rank_key);
