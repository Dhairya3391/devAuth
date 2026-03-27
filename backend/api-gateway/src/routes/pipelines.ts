import express from "express";
import { CandidatePipelineService } from "../services/candidate_pipeline_service";
import { PipelineStageService } from "../services/pipeline_stage_service";
import { PipelineCandidateService } from "../services/pipeline_candidate_service";
import { Logger } from "@devauth/shared-utils";

const router = express.Router();
const logger = Logger.getInstance({ service: "api-gateway" });

/**
 * @route GET /api/pipelines
 * @desc Get all pipelines for an organization
 * @access Private
 */
router.get("/", async (req, res) => {
  try {
    const { organizationId } = req.query;

    if (!organizationId) {
      return res.status(400).json({
        success: false,
        error: "Organization ID is required",
      });
    }

    const pipelines =
      await CandidatePipelineService.getPipelinesByOrganizationId(
        organizationId as string,
      );

    res.status(200).json({
      success: true,
      data: pipelines,
    });
  } catch (error) {
    logger.error("Failed to fetch pipelines", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch pipelines",
    });
  }
});

/**
 * @route GET /api/pipelines/:id
 * @desc Get a specific pipeline by ID
 * @access Private
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const pipeline = await CandidatePipelineService.getPipelineById(id);

    if (!pipeline) {
      return res.status(404).json({
        success: false,
        error: "Pipeline not found",
      });
    }

    res.status(200).json({
      success: true,
      data: pipeline,
    });
  } catch (error) {
    logger.error("Failed to fetch pipeline", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch pipeline",
    });
  }
});

/**
 * @route POST /api/pipelines
 * @desc Create a new pipeline
 * @access Private
 */
router.post("/", async (req, res) => {
  try {
    const pipelineData = req.body;

    // Validate required fields
    if (!pipelineData.organizationId || !pipelineData.createdBy) {
      return res.status(400).json({
        success: false,
        error: "Organization ID and Created By are required",
      });
    }

    const pipeline =
      await CandidatePipelineService.createPipeline(pipelineData);

    res.status(201).json({
      success: true,
      data: pipeline,
    });
  } catch (error) {
    logger.error("Failed to create pipeline", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to create pipeline",
    });
  }
});

/**
 * @route PUT /api/pipelines/:id
 * @desc Update a pipeline
 * @access Private
 */
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const pipeline = await CandidatePipelineService.updatePipeline(
      id,
      updateData,
    );

    if (!pipeline) {
      return res.status(404).json({
        success: false,
        error: "Pipeline not found",
      });
    }

    res.status(200).json({
      success: true,
      data: pipeline,
    });
  } catch (error) {
    logger.error("Failed to update pipeline", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to update pipeline",
    });
  }
});

/**
 * @route DELETE /api/pipelines/:id
 * @desc Delete a pipeline
 * @access Private
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const success = await CandidatePipelineService.deletePipeline(id);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: "Pipeline not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Pipeline deleted successfully",
    });
  } catch (error) {
    logger.error("Failed to delete pipeline", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to delete pipeline",
    });
  }
});

/**
 * Pipeline Stage Routes
 */

/**
 * @route GET /api/pipelines/:pipelineId/stages
 * @desc Get all stages for a pipeline
 * @access Private
 */
router.get("/:pipelineId/stages", async (req, res) => {
  try {
    const { pipelineId } = req.params;

    const stages = await PipelineStageService.getStagesByPipelineId(pipelineId);

    res.status(200).json({
      success: true,
      data: stages,
    });
  } catch (error) {
    logger.error("Failed to fetch pipeline stages", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch pipeline stages",
    });
  }
});

/**
 * @route POST /api/pipelines/:pipelineId/stages
 * @desc Create a new stage for a pipeline
 * @access Private
 */
router.post("/:pipelineId/stages", async (req, res) => {
  try {
    const { pipelineId } = req.params;
    const stageData = { ...req.body, pipelineId };

    const stage = await PipelineStageService.createStage(stageData);

    res.status(201).json({
      success: true,
      data: stage,
    });
  } catch (error) {
    logger.error("Failed to create pipeline stage", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to create pipeline stage",
    });
  }
});

/**
 * @route PUT /api/pipelines/:pipelineId/stages/:stageId
 * @desc Update a pipeline stage
 * @access Private
 */
router.put("/:pipelineId/stages/:stageId", async (req, res) => {
  try {
    const { stageId } = req.params;
    const updateData = req.body;

    const stage = await PipelineStageService.updateStage(stageId, updateData);

    if (!stage) {
      return res.status(404).json({
        success: false,
        error: "Pipeline stage not found",
      });
    }

    res.status(200).json({
      success: true,
      data: stage,
    });
  } catch (error) {
    logger.error("Failed to update pipeline stage", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to update pipeline stage",
    });
  }
});

/**
 * @route DELETE /api/pipelines/:pipelineId/stages/:stageId
 * @desc Delete a pipeline stage
 * @access Private
 */
router.delete("/:pipelineId/stages/:stageId", async (req, res) => {
  try {
    const { stageId } = req.params;

    const success = await PipelineStageService.deleteStage(stageId);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: "Pipeline stage not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Pipeline stage deleted successfully",
    });
  } catch (error) {
    logger.error("Failed to delete pipeline stage", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to delete pipeline stage",
    });
  }
});

/**
 * Pipeline Candidate Routes
 */

/**
 * @route GET /api/pipelines/:pipelineId/candidates
 * @desc Get all candidates in a pipeline
 * @access Private
 */
router.get("/:pipelineId/candidates", async (req, res) => {
  try {
    const { pipelineId } = req.params;

    const candidates =
      await PipelineCandidateService.getPipelineCandidatesByPipelineId(
        pipelineId,
      );

    res.status(200).json({
      success: true,
      data: candidates,
    });
  } catch (error) {
    logger.error("Failed to fetch pipeline candidates", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch pipeline candidates",
    });
  }
});

/**
 * @route POST /api/pipelines/:pipelineId/candidates
 * @desc Add a candidate to a pipeline
 * @access Private
 */
router.post("/:pipelineId/candidates", async (req, res) => {
  try {
    const { pipelineId } = req.params;
    const pipelineCandidateData = { ...req.body, pipelineId };

    // Validate required fields
    if (!pipelineCandidateData.candidateId || !pipelineCandidateData.addedBy) {
      return res.status(400).json({
        success: false,
        error: "Candidate ID and Added By are required",
      });
    }

    const pipelineCandidate =
      await PipelineCandidateService.addCandidateToPipeline(
        pipelineCandidateData,
      );

    res.status(201).json({
      success: true,
      data: pipelineCandidate,
    });
  } catch (error) {
    logger.error("Failed to add candidate to pipeline", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to add candidate to pipeline",
    });
  }
});

/**
 * @route PUT /api/pipelines/:pipelineId/candidates/:candidateId
 * @desc Move a candidate to a different stage
 * @access Private
 */
router.put("/:pipelineId/candidates/:candidateId", async (req, res) => {
  try {
    const { pipelineId, candidateId } = req.params;
    const { stageId } = req.body;

    // First, find the pipeline candidate record
    const pipelineCandidates =
      await PipelineCandidateService.getPipelineCandidatesByPipelineId(
        pipelineId,
      );
    const pipelineCandidate = pipelineCandidates.find(
      (pc) => pc.candidateId === candidateId,
    );

    if (!pipelineCandidate) {
      return res.status(404).json({
        success: false,
        error: "Candidate not found in pipeline",
      });
    }

    const updatedCandidate =
      await PipelineCandidateService.moveCandidateToStage(
        pipelineCandidate.id,
        stageId,
      );

    if (!updatedCandidate) {
      return res.status(404).json({
        success: false,
        error: "Failed to move candidate",
      });
    }

    res.status(200).json({
      success: true,
      data: updatedCandidate,
    });
  } catch (error) {
    logger.error("Failed to move candidate to stage", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to move candidate to stage",
    });
  }
});

/**
 * @route DELETE /api/pipelines/:pipelineId/candidates/:candidateId
 * @desc Remove a candidate from a pipeline
 * @access Private
 */
router.delete("/:pipelineId/candidates/:candidateId", async (req, res) => {
  try {
    const { pipelineId, candidateId } = req.params;

    // First, find the pipeline candidate record
    const pipelineCandidates =
      await PipelineCandidateService.getPipelineCandidatesByPipelineId(
        pipelineId,
      );
    const pipelineCandidate = pipelineCandidates.find(
      (pc) => pc.candidateId === candidateId,
    );

    if (!pipelineCandidate) {
      return res.status(404).json({
        success: false,
        error: "Candidate not found in pipeline",
      });
    }

    const success = await PipelineCandidateService.removeCandidateFromPipeline(
      pipelineCandidate.id,
    );

    if (!success) {
      return res.status(404).json({
        success: false,
        error: "Failed to remove candidate from pipeline",
      });
    }

    res.status(200).json({
      success: true,
      message: "Candidate removed from pipeline successfully",
    });
  } catch (error) {
    logger.error("Failed to remove candidate from pipeline", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to remove candidate from pipeline",
    });
  }
});

export default router;
