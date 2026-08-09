-- schema.sql
CREATE DATABASE fake_scheme_db;

\c fake_scheme_db;

CREATE TABLE IF NOT EXISTS government_schemes (
    id SERIAL PRIMARY KEY,
    scheme_name VARCHAR(300) NOT NULL,
    ministry VARCHAR(200),
    official_url VARCHAR(500),
    category VARCHAR(100),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_queries (
    id SERIAL PRIMARY KEY,
    query_type VARCHAR(50),
    input_data TEXT,
    prediction VARCHAR(50),
    credibility_score FLOAT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);