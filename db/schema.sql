-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Monster types (danh sách quái vật)
CREATE TABLE IF NOT EXISTS monster_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_vn VARCHAR(100) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL, -- fire, water, earth, wind, spirit
    rarity VARCHAR(20) NOT NULL DEFAULT 'common', -- common, uncommon, rare, legendary
    base_hp INTEGER NOT NULL DEFAULT 100,
    base_attack INTEGER NOT NULL DEFAULT 50,
    base_defense INTEGER NOT NULL DEFAULT 50,
    base_speed INTEGER NOT NULL DEFAULT 50,
    catch_rate FLOAT NOT NULL DEFAULT 0.5, -- 0.0 - 1.0
    image_url VARCHAR(255),
    region VARCHAR(50) -- north, central, south
);

-- Players
CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    level INTEGER NOT NULL DEFAULT 1,
    experience INTEGER NOT NULL DEFAULT 0,
    pokeballs INTEGER NOT NULL DEFAULT 20,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_location GEOGRAPHY(POINT, 4326)
);

-- Player's caught monsters
CREATE TABLE IF NOT EXISTS player_monsters (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    monster_type_id INTEGER REFERENCES monster_types(id),
    nickname VARCHAR(100),
    hp INTEGER NOT NULL,
    attack INTEGER NOT NULL,
    defense INTEGER NOT NULL,
    speed INTEGER NOT NULL,
    level INTEGER NOT NULL DEFAULT 1,
    experience INTEGER NOT NULL DEFAULT 0,
    caught_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    caught_location GEOGRAPHY(POINT, 4326)
);

-- Landmarks (Gyms & PokéStops - địa điểm nổi tiếng VN)
CREATE TABLE IF NOT EXISTS landmarks (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL, -- gym, pokestop
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    region VARCHAR(50), -- north, central, south
    image_url VARCHAR(255)
);

-- Active wild monster spawns
CREATE TABLE IF NOT EXISTS wild_spawns (
    id SERIAL PRIMARY KEY,
    monster_type_id INTEGER REFERENCES monster_types(id),
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    spawned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_caught BOOLEAN DEFAULT FALSE
);

-- Spatial indexes for fast geo queries
CREATE INDEX IF NOT EXISTS idx_wild_spawns_location ON wild_spawns USING GIST(location);
CREATE INDEX IF NOT EXISTS idx_landmarks_location ON landmarks USING GIST(location);
CREATE INDEX IF NOT EXISTS idx_players_last_location ON players USING GIST(last_location);
