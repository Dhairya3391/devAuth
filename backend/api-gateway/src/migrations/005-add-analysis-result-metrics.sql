-- Add additional analysis result metrics
ALTER TABLE IF EXISTS analysis_results
    ADD COLUMN IF NOT EXISTS authorship_evidence JSONB,
    ADD COLUMN IF NOT EXISTS team_dynamics JSONB,
    ADD COLUMN IF NOT EXISTS current_skills JSONB,
    ADD COLUMN IF NOT EXISTS predicted_mastery JSONB;
