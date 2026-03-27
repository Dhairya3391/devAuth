import { Queue, Worker, Job, QueueEvents } from "bullmq";
import { RedisConfig } from "./types";
import { QueueConfig } from "./config";
import { Logger } from "./logger";

export interface QueueServiceOptions {
  redisConfig: RedisConfig;
  queueConfig: QueueConfig;
  logger?: Logger;
}

export class QueueService {
  private queues: Map<string, Queue> = new Map();
  private workers: Map<string, Worker> = new Map();
  private queueEvents: Map<string, QueueEvents> = new Map();
  private logger: Logger;
  private redisConfig: RedisConfig;
  private queueConfig: QueueConfig;

  constructor(options: QueueServiceOptions) {
    this.redisConfig = options.redisConfig;
    this.queueConfig = options.queueConfig;
    this.logger = options.logger || Logger.getInstance();
  }

  public createQueue(name: string): Queue {
    if (this.queues.has(name)) {
      return this.queues.get(name)!;
    }

    const connection = {
      host: this.redisConfig.host,
      port: this.redisConfig.port,
      password: this.redisConfig.password,
      db: this.redisConfig.db,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    };

    const queue = new Queue(name, {
      connection,
      defaultJobOptions: {
        attempts: this.queueConfig.attempts,
        backoff: this.queueConfig.backoff,
        removeOnComplete: this.queueConfig.removeOnComplete,
        removeOnFail: this.queueConfig.removeOnFail,
      },
    });

    this.queues.set(name, queue);
    this.logger.info(`Queue ${name} created successfully`);
    return queue;
  }

  public createWorker(
    queueName: string,
    processor: (job: Job) => Promise<any>,
  ): Worker {
    if (this.workers.has(queueName)) {
      return this.workers.get(queueName)!;
    }

    const connection = {
      host: this.redisConfig.host,
      port: this.redisConfig.port,
      password: this.redisConfig.password,
      db: this.redisConfig.db,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    };

    const worker = new Worker(queueName, processor, {
      connection,
      concurrency: this.queueConfig.concurrency,
    });

    this.workers.set(queueName, worker);
    this.logger.info(`Worker for queue ${queueName} created successfully`);
    return worker;
  }

  public getQueue(name: string): Queue | undefined {
    return this.queues.get(name);
  }

  public getWorker(queueName: string): Worker | undefined {
    return this.workers.get(queueName);
  }

  public async addJob<T>(
    queueName: string,
    name: string,
    data: T,
    options?: any,
  ): Promise<Job<T>> {
    const queue = this.queues.get(queueName) ?? this.createQueue(queueName);

    const job = await queue.add(name, data, {
      ...options,
      priority: options?.priority || 1,
    });

    this.logger.info(`Job ${name} added to queue ${queueName}`, {
      jobId: job.id,
    });
    return job;
  }

  public async close(): Promise<void> {
    // Close all queues
    for (const [name, queue] of this.queues) {
      await queue.close();
      this.logger.info(`Queue ${name} closed`);
    }

    // Close all workers
    for (const [name, worker] of this.workers) {
      await worker.close();
      this.logger.info(`Worker for queue ${name} closed`);
    }

    // Close all queue events
    for (const [name, queueEvents] of this.queueEvents) {
      await queueEvents.close();
      this.logger.info(`QueueEvents for queue ${name} closed`);
    }

    this.queues.clear();
    this.workers.clear();
    this.queueEvents.clear();
  }

  public async getQueueMetrics(queueName: string): Promise<any> {
    const queue = this.queues.get(queueName) ?? this.createQueue(queueName);

    const counts = await queue.getJobCounts();
    const isPaused = await queue.isPaused();

    return {
      name: queueName,
      counts,
      isPaused,
    };
  }
}

export const createQueueService = (
  options: QueueServiceOptions,
): QueueService => {
  return new QueueService(options);
};

export default QueueService;
