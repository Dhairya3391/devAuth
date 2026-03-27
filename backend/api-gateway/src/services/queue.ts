import { Job } from "bullmq";
import { QueueService, Logger, config } from "@devauth/shared-utils";

const normalizeError = (error: unknown): Error => {
  if (error instanceof Error) {
    return error;
  }

  const message = typeof error === "string" ? error : JSON.stringify(error);
  return new Error(message);
};

// Initialize logger
const logger = Logger.getInstance({ service: "api-gateway-queue" });

// Define queue names
export const QUEUES = {
  HIGH_PRIORITY: "high-priority",
  NORMAL_PRIORITY: "normal-priority",
  LOW_PRIORITY: "low-priority",
  ANALYSIS: "analysis",
  INTEGRATION: "integration",
  NOTIFICATION: "notification",
  BILLING: "billing",
};

// Job types
export enum JobType {
  // Analysis jobs
  ANALYZE_REPOSITORY = "analyze-repository",
  GENERATE_REPORT = "generate-report",
  DETECT_PATTERNS = "detect-patterns",

  // Integration jobs
  SYNC_GITHUB = "sync-github",
  SYNC_GITLAB = "sync-gitlab",
  SYNC_BITBUCKET = "sync-bitbucket",
  SYNC_GREENHOUSE = "sync-greenhouse",
  SYNC_LEVER = "sync-lever",

  // Notification jobs
  SEND_EMAIL = "send-email",
  SEND_SMS = "send-sms",
  SEND_SLACK = "send-slack",
  SEND_TEAMS = "send-teams",

  // Billing jobs
  PROCESS_PAYMENT = "process-payment",
  GENERATE_INVOICE = "generate-invoice",
  SEND_RECEIPT = "send-receipt",

  // General jobs
  DATA_EXPORT = "data-export",
  DATA_IMPORT = "data-import",
  BACKUP_DATABASE = "backup-database",
}

// Priority levels
export enum JobPriority {
  HIGH = 1,
  NORMAL = 2,
  LOW = 3,
}

// Job data interfaces
export interface AnalyzeRepositoryJobData {
  candidateId: string;
  repositoryId: string;
  provider: string;
  url: string;
}

export interface GenerateReportJobData {
  candidateId: string;
  reportType: string;
  format: string;
}

export interface SendEmailJobData {
  to: string;
  subject: string;
  body: string;
  template?: string;
  variables?: Record<string, any>;
}

export interface ProcessPaymentJobData {
  organizationId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
}

// Queue service class
export class ApiGatewayQueueService {
  private queueService: QueueService;
  private logger: Logger;

  constructor() {
    this.logger = Logger.getInstance({ service: "api-gateway-queue" });
    this.queueService = new QueueService({
      redisConfig: config.redis,
      queueConfig: config.queue,
      logger: this.logger,
    });
  }

  /**
   * Add a job to the appropriate queue based on type and priority
   */
  public async addJob<T>(
    jobType: JobType,
    data: T,
    priority: JobPriority = JobPriority.NORMAL,
  ): Promise<Job<T>> {
    try {
      // Determine which queue to use based on job type
      let queueName: string;

      if (
        jobType.startsWith("analyze-") ||
        jobType.startsWith("generate-") ||
        jobType.startsWith("detect-")
      ) {
        queueName = QUEUES.ANALYSIS;
      } else if (jobType.startsWith("sync-")) {
        queueName = QUEUES.INTEGRATION;
      } else if (jobType.startsWith("send-")) {
        queueName = QUEUES.NOTIFICATION;
      } else if (
        jobType.startsWith("process-") ||
        jobType.startsWith("generate-invoice") ||
        jobType.startsWith("send-receipt")
      ) {
        queueName = QUEUES.BILLING;
      } else {
        // Default to priority-based queues
        switch (priority) {
          case JobPriority.HIGH:
            queueName = QUEUES.HIGH_PRIORITY;
            break;
          case JobPriority.LOW:
            queueName = QUEUES.LOW_PRIORITY;
            break;
          default:
            queueName = QUEUES.NORMAL_PRIORITY;
        }
      }

      // Add job to queue
      const job = await this.queueService.addJob<T>(queueName, jobType, data, {
        priority,
      });

      this.logger.info(`Job ${jobType} added to queue ${queueName}`, {
        jobId: job.id,
        queue: queueName,
        priority,
      });

      return job;
    } catch (error: unknown) {
      const err = normalizeError(error);

      this.logger.error(`Failed to add job ${jobType} to queue`, {
        error: err.message,
        stack: err.stack,
        jobType,
        priority,
      });
      throw err;
    }
  }

  /**
   * Get queue metrics
   */
  public async getQueueMetrics(queueName: string) {
    try {
      const metrics = await this.queueService.getQueueMetrics(queueName);
      return metrics;
    } catch (error: unknown) {
      const err = normalizeError(error);

      this.logger.error(`Failed to get metrics for queue ${queueName}`, {
        error: err.message,
        stack: err.stack,
      });
      throw err;
    }
  }

  /**
   * Close all connections
   */
  public async close() {
    await this.queueService.close();
  }
}

// Create singleton instance
export const apiGatewayQueueService = new ApiGatewayQueueService();
