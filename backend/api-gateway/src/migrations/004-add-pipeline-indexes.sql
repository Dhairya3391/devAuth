-- Add indexes for pipeline-related tables
CREATE INDEX IF NOT EXISTS idx_candidate_pipelines_organization_id ON candidate_pipelines(organization_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_stages_pipeline_id ON pipeline_stages(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_stages_order_index ON pipeline_stages(order_index);
CREATE INDEX IF NOT EXISTS idx_pipeline_candidates_pipeline_id ON pipeline_candidates(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_candidates_candidate_id ON pipeline_candidates(candidate_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_candidates_stage_id ON pipeline_candidates(stage_id);