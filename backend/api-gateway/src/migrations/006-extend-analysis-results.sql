-- Extend analysis_results table with additional metadata used across services
ALTER TABLE IF EXISTS analysis_results
    ADD COLUMN IF NOT EXISTS repository_id UUID,
    ADD COLUMN IF NOT EXISTS type VARCHAR(100),
    ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 2,
    ADD COLUMN IF NOT EXISTS score DECIMAL(5,2),
    ADD COLUMN IF NOT EXISTS summary TEXT,
    ADD COLUMN IF NOT EXISTS details JSONB;

-- Indexes to speed up lookups by repository and type
CREATE INDEX IF NOT EXISTS idx_analysis_results_repository_id ON analysis_results(repository_id);
CREATE INDEX IF NOT EXISTS idx_analysis_results_type ON analysis_results(type);
