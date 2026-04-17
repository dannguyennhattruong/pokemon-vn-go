-- Track POI visits (1 claim per POI per day)
CREATE TABLE IF NOT EXISTS poi_visits (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    poi_id VARCHAR(50) NOT NULL, -- osm_xxxxx
    visited_at DATE NOT NULL DEFAULT CURRENT_DATE,
    UNIQUE(player_id, poi_id, visited_at)
);
