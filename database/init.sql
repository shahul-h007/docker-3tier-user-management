
-- Create users table

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample users

INSERT INTO users (name, email)
VALUES
    ('Shahul', 'shahul@example.com'),
    ('Salman', 'salman@example.com')
ON CONFLICT (email) DO NOTHING;

