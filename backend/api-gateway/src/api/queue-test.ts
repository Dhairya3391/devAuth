import { Request, Response, Router } from "express";
import {
  apiGatewayQueueService,
  JobType,
  JobPriority,
  AnalyzeRepositoryJobData,
  SendEmailJobData,
} from "../services/queue";

const router = Router();

/**
 * Test route to add a job to the analysis queue
 * POST /api/test/queue/analysis
 */
router.post("/analysis", async (req: Request, res: Response) => {
  try {
    const { candidateId, repositoryId, provider, url } = req.body;

    // Validate required fields
    if (!candidateId || !repositoryId || !provider || !url) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: candidateId, repositoryId, provider, url",
      });
    }

    // Create job data
    const jobData: AnalyzeRepositoryJobData = {
      candidateId,
      repositoryId,
      provider,
      url,
    };

    // Add job to queue
    const job = await apiGatewayQueueService.addJob<AnalyzeRepositoryJobData>(
      JobType.ANALYZE_REPOSITORY,
      jobData,
      JobPriority.NORMAL,
    );

    res.status(200).json({
      success: true,
      message: "Analysis job added to queue successfully",
      data: {
        jobId: job.id,
        queue: "analysis",
        jobType: JobType.ANALYZE_REPOSITORY,
      },
    });
  } catch (error) {
    console.error("Error adding analysis job to queue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add analysis job to queue",
      error: error.message,
    });
  }
});

/**
 * Test route to add a job to the notification queue
 * POST /api/test/queue/notification
 */
router.post("/notification", async (req: Request, res: Response) => {
  try {
    const { to, subject, body } = req.body;

    // Validate required fields
    if (!to || !subject || !body) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: to, subject, body",
      });
    }

    // Create job data
    const jobData: SendEmailJobData = {
      to,
      subject,
      body,
    };

    // Add job to queue
    const job = await apiGatewayQueueService.addJob<SendEmailJobData>(
      JobType.SEND_EMAIL,
      jobData,
      JobPriority.NORMAL,
    );

    res.status(200).json({
      success: true,
      message: "Notification job added to queue successfully",
      data: {
        jobId: job.id,
        queue: "notification",
        jobType: JobType.SEND_EMAIL,
      },
    });
  } catch (error) {
    console.error("Error adding notification job to queue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add notification job to queue",
      error: error.message,
    });
  }
});

/**
 * Test route to add a job to the high priority queue
 * POST /api/test/queue/high-priority
 */
router.post("/high-priority", async (req: Request, res: Response) => {
  try {
    const { data, jobType } = req.body;

    // Validate required fields
    if (!data || !jobType) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: data, jobType",
      });
    }

    // Add job to queue
    const job = await apiGatewayQueueService.addJob(
      jobType,
      data,
      JobPriority.HIGH,
    );

    res.status(200).json({
      success: true,
      message: "High priority job added to queue successfully",
      data: {
        jobId: job.id,
        queue: "high-priority",
        jobType,
        priority: JobPriority.HIGH,
      },
    });
  } catch (error) {
    console.error("Error adding high priority job to queue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add high priority job to queue",
      error: error.message,
    });
  }
});

export default router;
