import { CandidatePipelineService } from "../services/candidate_pipeline_service";
import { PipelineStageService } from "../services/pipeline_stage_service";
import { PipelineCandidateService } from "../services/pipeline_candidate_service";

// Mock data for testing
const mockPipelineData = {
  organizationId: "org-123",
  name: "Test Pipeline",
  description: "A test pipeline for verification",
  createdBy: "user-456",
};

const mockStageData = {
  pipelineId: "pipeline-789",
  name: "Test Stage",
  orderIndex: 0,
  description: "A test stage",
};

const mockPipelineCandidateData = {
  pipelineId: "pipeline-789",
  candidateId: "candidate-123",
  addedBy: "user-456",
  notes: "Test candidate for pipeline",
};

// Test the services
async function testPipelineServices() {
  try {
    console.log("Testing CandidatePipelineService...");

    // Test creating a pipeline
    const pipeline =
      await CandidatePipelineService.createPipeline(mockPipelineData);
    console.log("✓ Pipeline created:", pipeline.id);

    // Test getting a pipeline
    const fetchedPipeline = await CandidatePipelineService.getPipelineById(
      pipeline.id,
    );
    console.log("✓ Pipeline fetched:", fetchedPipeline?.name);

    // Test updating a pipeline
    const updatedPipeline = await CandidatePipelineService.updatePipeline(
      pipeline.id,
      {
        name: "Updated Test Pipeline",
      },
    );
    console.log("✓ Pipeline updated:", updatedPipeline?.name);

    console.log("\nTesting PipelineStageService...");

    // Test creating a stage
    const stageData = { ...mockStageData, pipelineId: pipeline.id };
    const stage = await PipelineStageService.createStage(stageData);
    console.log("✓ Stage created:", stage.id);

    // Test getting stages by pipeline
    const stages = await PipelineStageService.getStagesByPipelineId(
      pipeline.id,
    );
    console.log("✓ Stages fetched:", stages.length);

    console.log("\nTesting PipelineCandidateService...");

    // Test adding a candidate to pipeline
    const pipelineCandidateData = {
      ...mockPipelineCandidateData,
      pipelineId: pipeline.id,
    };
    const pipelineCandidate =
      await PipelineCandidateService.addCandidateToPipeline(
        pipelineCandidateData,
      );
    console.log("✓ Candidate added to pipeline:", pipelineCandidate.id);

    // Test getting pipeline candidates
    const pipelineCandidates =
      await PipelineCandidateService.getPipelineCandidatesByPipelineId(
        pipeline.id,
      );
    console.log("✓ Pipeline candidates fetched:", pipelineCandidates.length);

    // Test moving candidate to stage
    const movedCandidate = await PipelineCandidateService.moveCandidateToStage(
      pipelineCandidate.id,
      stage.id,
    );
    console.log("✓ Candidate moved to stage:", movedCandidate?.stageId);

    // Cleanup
    await PipelineCandidateService.removeCandidateFromPipeline(
      pipelineCandidate.id,
    );
    await PipelineStageService.deleteStage(stage.id);
    await CandidatePipelineService.deletePipeline(pipeline.id);

    console.log("\n✓ All tests passed!");
  } catch (error) {
    console.error("✗ Test failed:", error);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testPipelineServices();
}

export default testPipelineServices;
