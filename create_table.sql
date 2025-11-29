CREATE TABLE IF NOT EXISTS movie_chunks (
  id TEXT PRIMARY KEY,
  text TEXT,
  metadata JSONB,
  embedding vector(768)
);

DROP TABLE IF EXISTS user_watchlist;

CREATE TABLE user_watchlist (
    user_id text NOT NULL,
    movie_id integer NOT NULL,
    added_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT user_watchlist_pkey PRIMARY KEY (user_id, movie_id)
);

