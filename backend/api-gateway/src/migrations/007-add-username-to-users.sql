-- Ensure users table has a username column and populate it from existing emails
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS username VARCHAR(100);

-- Populate missing usernames using existing email values
UPDATE users
SET username = email
WHERE username IS NULL;

-- Enforce uniqueness on the username column if not already present
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'users'::regclass
          AND conname = 'users_username_key'
    ) THEN
        ALTER TABLE users ADD CONSTRAINT users_username_key UNIQUE (username);
    END IF;
END;
$$;
