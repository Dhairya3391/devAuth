// Import all models to ensure they are initialized
import "./candidate";
import "./candidate_pipeline";
import "./pipeline_stage";
import "./pipeline_candidate";
import "./repository";
import "./analysis_result";

export {
  // Export models for direct use if needed
  default as Candidate,
  Candidate as CandidateModel,
} from "./candidate";

export {
  default as CandidatePipeline,
  CandidatePipeline as CandidatePipelineModel,
} from "./candidate_pipeline";

export {
  default as PipelineStage,
  PipelineStage as PipelineStageModel,
} from "./pipeline_stage";

export {
  default as PipelineCandidate,
  PipelineCandidate as PipelineCandidateModel,
} from "./pipeline_candidate";

export {
  default as Repository,
  Repository as RepositoryModel,
} from "./repository";

export {
  default as AnalysisResult,
  AnalysisResult as AnalysisResultModel,
} from "./analysis_result";
