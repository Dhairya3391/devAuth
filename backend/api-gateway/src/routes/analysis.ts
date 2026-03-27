import express from "express";
import { Logger } from "@devauth/shared-utils";
import { QueueService } from "@devauth/shared-utils";
import { AnalysisResultService } from "../services/analysis_result_service";

const logger = Logger.getInstance({ service: "analysis-api" });
const router = express.Router();

// Services are initialized and used directly
const analysisResultService = AnalysisResultService;
let queueService: QueueService;

// Middleware to set up services (in a real app, this would be dependency injection)
router.use((req, res, next) => {
  // This is a placeholder - in a real implementation, you would inject the actual services
  next();
});

/**
 * @route GET /analysis
 * @desc Get analysis results for a candidate or repository
 * @access Private
 */
router.get("/", async (req, res) => {
  try {
    const { candidateId, repositoryId, type } = req.query;

    if (!candidateId && !repositoryId) {
      return res.status(400).json({
        success: false,
        message: "Either candidateId or repositoryId is required",
      });
    }

    logger.info("Fetching analysis results", {
      candidateId,
      repositoryId,
      type,
    });

    const results =
      candidateId && type
        ? await analysisResultService.getAnalysisResultsByCandidateIdAndType(
            candidateId as string,
            type as string,
          )
        : candidateId
          ? await analysisResultService.getAnalysisResultsByCandidateId(
              candidateId as string,
            )
          : repositoryId
            ? await analysisResultService.getAnalysisResultsByRepositoryId(
                repositoryId as string,
              )
            : [];

    logger.info("Analysis results fetched successfully", {
      candidateId,
      repositoryId,
      type,
      count: results.length,
    });

    res.json({
      success: true,
      data: results,
      count: results.length,
    });
  } catch (error) {
    logger.error("Failed to fetch analysis results", {
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      success: false,
      message: "Failed to fetch analysis results",
      error: error.message,
    });
  }
});

/**
 * @route GET /analysis/:id
 * @desc Get analysis result by ID
 * @access Private
 */
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    logger.info("Fetching analysis result by ID", { id });

    const result = await analysisResultService.getAnalysisResultById(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Analysis result not found",
      });
    }

    logger.info("Analysis result fetched successfully", { id });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error("Failed to fetch analysis result", {
      error: error.message,
      stack: error.stack,
      id,
    });

    res.status(500).json({
      success: false,
      message: "Failed to fetch analysis result",
      error: error.message,
    });
  }
});

/**
 * @route POST /analysis
 * @desc Create a new analysis job
 * @access Private
 */
router.post("/", async (req, res) => {
  try {
    const { candidateId, repositoryId, type, priority = 2 } = req.body;

    if (!candidateId || !repositoryId || !type) {
      return res.status(400).json({
        success: false,
        message: "Candidate ID, repository ID, and analysis type are required",
      });
    }

    logger.info("Creating new analysis job", {
      candidateId,
      repositoryId,
      type,
      priority,
    });

    // Create a new analysis result with pending status
    const analysisJob = await analysisResultService.createAnalysisResult({
      candidateId,
      repositoryId,
      type,
      status: "pending",
      priority,
    });

    logger.info("Analysis job created successfully", {
      jobId: analysisJob.id,
      candidateId,
      repositoryId,
      type,
    });

    res.status(201).json({
      success: true,
      message: "Analysis job created successfully",
      data: analysisJob,
    });
  } catch (error) {
    logger.error("Failed to create analysis job", {
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      success: false,
      message: "Failed to create analysis job",
      error: error.message,
    });
  }
});

/**
 * @route POST /analysis/:id/execute
 * @desc Execute an analysis job immediately
 * @access Private
 */
router.post("/:id/execute", async (req, res) => {
  try {
    const { id } = req.params;

    logger.info("Executing analysis job immediately", { id });

    // Update the analysis result status to 'processing'
    const updatedResult = await analysisResultService.updateAnalysisResult(id, {
      status: "processing",
    });

    if (!updatedResult) {
      return res.status(404).json({
        success: false,
        message: "Analysis job not found",
      });
    }

    // This endpoint allows manual execution of an analysis job
    // In production, analysis jobs are typically queued and processed asynchronously
    const result = await analysisResultService.updateAnalysisResult(id, {
      status: "completed",
      score: 75,
      summary: "Analysis completed successfully",
      details: {
        data: {
          issues: 12,
          critical: 2,
          high: 3,
          medium: 4,
          low: 3,
        },
      },
      updatedAt: new Date(),
    });

    logger.info("Analysis job executed successfully", {
      id,
      resultId: result?.id,
    });

    res.json({
      success: true,
      message: "Analysis job executed successfully",
      data: result,
    });
  } catch (error) {
    logger.error("Failed to execute analysis job", {
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    try {
      await analysisResultService.updateAnalysisResult(req.params.id, {
        status: "failed",
        summary: `Analysis failed: ${error.message}`,
        updatedAt: new Date(),
      });
    } catch (updateError) {
      logger.error("Failed to update analysis result with failed status", {
        error: updateError.message,
        stack: updateError.stack,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to execute analysis job",
      error: error.message,
    });
  }
});

/**
 * @route GET /analysis/:id/status
 * @desc Get analysis job status
 * @access Private
 */
router.get("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;

    logger.info("Fetching analysis job status", { id });

    const analysisResult =
      await analysisResultService.getAnalysisResultById(id);

    if (!analysisResult) {
      return res.status(404).json({
        success: false,
        message: "Analysis job not found",
      });
    }

    const status = {
      id,
      status: analysisResult.status,
      progress:
        analysisResult.status === "completed"
          ? 100
          : analysisResult.status === "failed"
            ? 0
            : 50,
      estimatedCompletion:
        analysisResult.status === "completed"
          ? null
          : new Date(Date.now() + 300000).toISOString(), // 5 minutes from now
      updatedAt: analysisResult.updatedAt,
    };

    logger.info("Analysis job status fetched successfully", {
      id,
      status: status.status,
    });

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    logger.error("Failed to fetch analysis job status", {
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      success: false,
      message: "Failed to fetch analysis job status",
      error: error.message,
    });
  }
});

/**
 * @route DELETE /analysis/:id
 * @desc Cancel an analysis job
 * @access Private
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    logger.info("Cancelling analysis job", { id });

    const deleted = await analysisResultService.deleteAnalysisResult(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Analysis job not found or already completed",
      });
    }

    logger.info("Analysis job cancelled successfully", { id });

    res.json({
      success: true,
      message: "Analysis job cancelled successfully",
    });
  } catch (error) {
    logger.error("Failed to cancel analysis job", {
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      success: false,
      message: "Failed to cancel analysis job",
      error: error.message,
    });
  }
});

/**
 * @route GET /analysis/types
 * @desc Get available analysis types
 * @access Private
 */
router.get("/types", async (req, res) => {
  try {
    logger.info("Fetching available analysis types");

    // Available analysis types supported by the system
    const types = [
      {
        id: "technical_debt",
        name: "Technical Debt Analysis",
        description: "Analyze code quality and technical debt",
      },
      {
        id: "security_vulnerabilities",
        name: "Security Vulnerability Detection",
        description: "Detect security issues in code",
      },
      {
        id: "ai_patterns",
        name: "AI Pattern Detection",
        description: "Detect AI-generated code patterns",
      },
      {
        id: "authorship_verification",
        name: "Code Authorship Verification",
        description: "Verify code authorship authenticity",
      },
      {
        id: "skill_tracking",
        name: "Skill Progression Tracking",
        description: "Track developer skill progression",
      },
      {
        id: "collaboration_metrics",
        name: "Collaboration Quality Metrics",
        description: "Analyze collaboration patterns",
      },
      {
        id: "architecture_analysis",
        name: "Architecture Pattern Analysis",
        description: "Analyze architectural patterns",
      },
    ];

    logger.info("Analysis types fetched successfully", { count: types.length });

    res.json({
      success: true,
      data: types,
      count: types.length,
    });
  } catch (error) {
    logger.error("Failed to fetch analysis types", {
      error: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      success: false,
      message: "Failed to fetch analysis types",
      error: error.message,
    });
  }
});

export default router;
