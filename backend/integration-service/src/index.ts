import { Worker } from "bullmq";
import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// Create a worker for repository fetching jobs
const worker = new Worker(
  "repository-fetch",
  async (job) => {
    console.log(`Processing repository fetch job ${job.id}`);
    // Repository fetching logic will be implemented here
    return { status: "completed", jobId: job.id };
  },
  { connection },
);

worker.on("completed", (job) => {
  console.log(`Repository fetch job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Repository fetch job ${job?.id} failed:`, err);
});

console.log("Integration service worker started");
