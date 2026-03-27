import { Worker, Job } from "bullmq";
import { QueueService, Logger, config } from "@devauth/shared-utils";
import analysisJobs from "./jobs/analysis_jobs";
import repositoryFetchJobs from "./jobs/repository_fetch";
import batchAnalysisJobs from "./jobs/batch_analysis";

// Initialize logger
const logger = Logger.getInstance({ service: "queue-workers" });

// Create queue service using shared utilities
const queueService = new QueueService({
  redisConfig: config.redis,
  queueConfig: config.queue,
  logger,
});

logger.info("Queue workers service starting...");

// Define queue names with priorities
const QUEUES = {
  HIGH_PRIORITY: "high-priority",
  NORMAL_PRIORITY: "normal-priority",
  LOW_PRIORITY: "low-priority",
  ANALYSIS: "analysis",
  INTEGRATION: "integration",
  NOTIFICATION: "notification",
  BILLING: "billing",
};

// Worker processors
const highPriorityProcessor = async (job: Job) => {
  logger.info(`Processing high priority job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  // Simulate processing time
  await new Promise((resolve) => setTimeout(resolve, 1000));

  logger.info(`High priority job ${job.id} completed`);
  return { status: "completed", jobId: job.id, jobType: job.name };
};

const normalPriorityProcessor = async (job: Job) => {
  logger.info(`Processing normal priority job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  // Simulate processing time
  await new Promise((resolve) => setTimeout(resolve, 2000));

  logger.info(`Normal priority job ${job.id} completed`);
  return { status: "completed", jobId: job.id, jobType: job.name };
};

const lowPriorityProcessor = async (job: Job) => {
  logger.info(`Processing low priority job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  // Simulate processing time
  await new Promise((resolve) => setTimeout(resolve, 3000));

  logger.info(`Low priority job ${job.id} completed`);
  return { status: "completed", jobId: job.id, jobType: job.name };
};

const analysisProcessor = async (job: Job) => {
  logger.info(`Processing analysis job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  try {
    // Route to appropriate analysis processor based on job name
    switch (job.name) {
      case "technical-debt-analysis":
        return await analysisJobs.processTechnicalDebtAnalysisJob(job);

      case "security-analysis":
        return await analysisJobs.processSecurityAnalysisJob(job);

      case "ai-pattern-detection":
        return await analysisJobs.processAIPatternDetectionJob(job);

      case "authorship-verification":
        return await analysisJobs.processAuthorshipVerificationJob(job);

      case "skill-tracking":
        return await analysisJobs.processSkillTrackingJob(job);

      case "collaboration-analysis":
        return await analysisJobs.processCollaborationAnalysisJob(job);

      case "architecture-analysis":
        return await analysisJobs.processArchitectureAnalysisJob(job);

      case "batch-candidate-analysis":
        return await batchAnalysisJobs.processBatchAnalysisJob(job);

      default:
        logger.warn(`Unknown analysis job type: ${job.name}`);
        return {
          status: "failed",
          jobId: job.id,
          jobType: job.name,
          error: "Unknown job type",
        };
    }
  } catch (error) {
    logger.error(`Analysis job ${job.id} failed:`, {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

const integrationProcessor = async (job: Job) => {
  logger.info(`Processing integration job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  // Simulate integration processing time
  await new Promise((resolve) => setTimeout(resolve, 3000));

  logger.info(`Integration job ${job.id} completed`);
  return { status: "completed", jobId: job.id, jobType: job.name };
};

const notificationProcessor = async (job: Job) => {
  logger.info(`Processing notification job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  // Simulate notification processing time
  await new Promise((resolve) => setTimeout(resolve, 1000));

  logger.info(`Notification job ${job.id} completed`);
  return { status: "completed", jobId: job.id, jobType: job.name };
};

const billingProcessor = async (job: Job) => {
  logger.info(`Processing billing job ${job.id} of type ${job.name}`, {
    jobId: job.id,
    jobType: job.name,
    data: job.data,
  });

  // Simulate billing processing time
  await new Promise((resolve) => setTimeout(resolve, 2000));

  logger.info(`Billing job ${job.id} completed`);
  return { status: "completed", jobId: job.id, jobType: job.name };
};

// Create workers
const highPriorityWorker = queueService.createWorker(
  QUEUES.HIGH_PRIORITY,
  highPriorityProcessor,
);
const normalPriorityWorker = queueService.createWorker(
  QUEUES.NORMAL_PRIORITY,
  normalPriorityProcessor,
);
const lowPriorityWorker = queueService.createWorker(
  QUEUES.LOW_PRIORITY,
  lowPriorityProcessor,
);
const analysisWorker = queueService.createWorker(
  QUEUES.ANALYSIS,
  analysisProcessor,
);
const integrationWorker = queueService.createWorker(
  QUEUES.INTEGRATION,
  integrationProcessor,
);
const notificationWorker = queueService.createWorker(
  QUEUES.NOTIFICATION,
  notificationProcessor,
);
const billingWorker = queueService.createWorker(
  QUEUES.BILLING,
  billingProcessor,
);

logger.info("Workers created successfully");

// Worker event handlers
const setupWorkerEvents = (worker: Worker, queueName: string) => {
  worker.on("completed", (job) => {
    logger.info(`${queueName} job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    logger.error(`${queueName} job ${job?.id} failed:`, {
      error: err.message,
      stack: err.stack,
    });
  });

  worker.on("error", (err) => {
    logger.error(`${queueName} worker error:`, {
      error: err.message,
      stack: err.stack,
    });
  });
};

// Setup event handlers for all workers
setupWorkerEvents(highPriorityWorker, QUEUES.HIGH_PRIORITY);
setupWorkerEvents(normalPriorityWorker, QUEUES.NORMAL_PRIORITY);
setupWorkerEvents(lowPriorityWorker, QUEUES.LOW_PRIORITY);
setupWorkerEvents(analysisWorker, QUEUES.ANALYSIS);
setupWorkerEvents(integrationWorker, QUEUES.INTEGRATION);
setupWorkerEvents(notificationWorker, QUEUES.NOTIFICATION);
setupWorkerEvents(billingWorker, QUEUES.BILLING);

// Graceful shutdown
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received, shutting down gracefully");
  await queueService.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  logger.info("SIGINT received, shutting down gracefully");
  await queueService.close();
  process.exit(0);
});

logger.info("Queue workers service started successfully");

// Export for testing
export { queueService, QUEUES };
