-- Database schema for Cinema Atlas (PostgreSQL)
-- Drop and create `movies` table

DROP TABLE IF EXISTS movies;

CREATE TABLE movies (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  year INTEGER NOT NULL,
  genre VARCHAR(120) NOT NULL,
  country VARCHAR(120) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  rating NUMERIC(3,1) NOT NULL,
  poster_url TEXT NOT NULL,
  short_description TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Optional: example index to speed up genre/country lookups
CREATE INDEX IF NOT EXISTS idx_movies_genre ON movies(genre);
CREATE INDEX IF NOT EXISTS idx_movies_country ON movies(country);

-- Sample SELECT to verify
-- SELECT id, title, genre, country, poster_url FROM movies LIMIT 10;
