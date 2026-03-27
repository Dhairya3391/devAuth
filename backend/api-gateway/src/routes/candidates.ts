import express from "express";
import { CandidateService } from "../services/candidate_service";
import { Logger } from "@devauth/shared-utils";

const router = express.Router();
const logger = Logger.getInstance({ service: "api-gateway" });

/**
 * @route GET /api/candidates
 * @desc Get all candidates for an organization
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

    const candidates = await CandidateService.getCandidatesByOrganizationId(
      organizationId as string,
    );

    res.status(200).json({
      success: true,
      data: candidates,
    });
  } catch (error) {
    logger.error("Failed to fetch candidates", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch candidates",
    });
  }
});

/**
 * @route GET /api/candidates/:id
 * @desc Get a specific candidate by ID
 * @access Private
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const candidate = await CandidateService.getCandidateById(id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        error: "Candidate not found",
      });
    }

    res.status(200).json({
      success: true,
      data: candidate,
    });
  } catch (error) {
    logger.error("Failed to fetch candidate", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch candidate",
    });
  }
});

/**
 * @route POST /api/candidates
 * @desc Create a new candidate
 * @access Private
 */
router.post("/", async (req, res) => {
  try {
    const candidateData = req.body;

    // Validate required fields
    if (!candidateData.organizationId) {
      return res.status(400).json({
        success: false,
        error: "Organization ID is required",
      });
    }

    const candidate = await CandidateService.createCandidate(candidateData);

    res.status(201).json({
      success: true,
      data: candidate,
    });
  } catch (error) {
    logger.error("Failed to create candidate", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to create candidate",
    });
  }
});

/**
 * @route PUT /api/candidates/:id
 * @desc Update a candidate
 * @access Private
 */
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const candidate = await CandidateService.updateCandidate(id, updateData);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        error: "Candidate not found",
      });
    }

    res.status(200).json({
      success: true,
      data: candidate,
    });
  } catch (error) {
    logger.error("Failed to update candidate", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to update candidate",
    });
  }
});

/**
 * @route DELETE /api/candidates/:id
 * @desc Delete a candidate
 * @access Private
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const success = await CandidateService.deleteCandidate(id);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: "Candidate not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Candidate deleted successfully",
    });
  } catch (error) {
    logger.error("Failed to delete candidate", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to delete candidate",
    });
  }
});

/**
 * @route GET /api/candidates/github/:username
 * @desc Get candidates by GitHub username
 * @access Private
 */
router.get("/github/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const candidates =
      await CandidateService.getCandidatesByGithubUsername(username);

    res.status(200).json({
      success: true,
      data: candidates,
    });
  } catch (error) {
    logger.error("Failed to fetch candidates by GitHub username", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch candidates by GitHub username",
    });
  }
});

/**
 * @route GET /api/candidates/status/:status
 * @desc Get candidates by status
 * @access Private
 */
router.get("/status/:status", async (req, res) => {
  try {
    const { status } = req.params;
    const { organizationId } = req.query;

    if (!organizationId) {
      return res.status(400).json({
        success: false,
        error: "Organization ID is required",
      });
    }

    const candidates = await CandidateService.getCandidatesByStatus(
      organizationId as string,
      status,
    );

    res.status(200).json({
      success: true,
      data: candidates,
    });
  } catch (error) {
    logger.error("Failed to fetch candidates by status", {
      error: (error as Error).message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch candidates by status",
    });
  }
});

export default router;
