import { Job } from "bullmq";
import { Logger } from "@devauth/shared-utils";
import { QueueService } from "@devauth/shared-utils";
import { RepositoryService } from "@devauth/integration-service/services/repository_service";
import { GitHubService } from "../services/github_service";

const logger = Logger.getInstance({ service: "repository-fetch-job" });
const githubService = new GitHubService();

// Repository service will be initialized with the queueService passed to the job functions
let repositoryService: RepositoryService;

/**
 * Process repository fetching job
 * @param job - BullMQ job containing repository fetching data
 * @param queueService - Queue service instance
 */
export const processRepositoryFetchJob = async (
  job: Job,
  queueService: QueueService,
) => {
  try {
    const { repositoryId, provider, accessToken } = job.data;

    logger.info("Processing repository fetch job", {
      jobId: job.id,
      repositoryId,
      provider,
    });

    // Validate required parameters
    if (!repositoryId || !provider || !accessToken) {
      throw new Error(
        "Missing required parameters: repositoryId, provider, or accessToken",
      );
    }

    // Initialize repository service with the provided queue service
    repositoryService = new RepositoryService({ queueService });

    // Get repository details
    const repository = await repositoryService.getRepositoryById(repositoryId);
    if (!repository) {
      throw new Error(`Repository not found: ${repositoryId}`);
    }

    // Fetch repository contents based on provider
    let contents: any[] = [];
    let commits: any[] = [];

    switch (provider) {
      case "github":
        const [owner, repo] = repository.fullName.split("/");
        contents = await githubService.getRepositoryContents(
          accessToken,
          owner,
          repo,
        );
        commits = await githubService.getRepositoryCommits(
          accessToken,
          owner,
          repo,
        );
        break;

      default:
        throw new Error(
          `Unsupported provider: ${provider}. Only GitHub is currently supported.`,
        );
    }

    // Process and store the fetched data
    // The fetched data can be used for:
    // 1. Code analysis jobs
    // 2. Commit history analysis
    // 3. Metadata extraction
    // 4. Further processing in analysis pipelines

    logger.info("Repository fetch job completed successfully", {
      jobId: job.id,
      repositoryId,
      provider,
      contentCount: contents.length,
      commitCount: commits.length,
    });

    // Update repository analysis timestamp
    await repositoryService.updateAnalysisTimestamp(repositoryId);

    return {
      success: true,
      repositoryId,
      provider,
      contentCount: contents.length,
      commitCount: commits.length,
    };
  } catch (error) {
    logger.error("Repository fetch job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    throw error;
  }
};

/**
 * Create repository fetching job
 * @param queueService - Queue service instance
 * @param repositoryId - Repository ID
 * @param provider - Code provider
 * @param accessToken - Access token for the provider
 * @param priority - Job priority (1-3, where 1 is highest)
 */
export const createRepositoryFetchJob = async (
  queueService: QueueService,
  repositoryId: string,
  provider: string,
  accessToken: string,
  priority: number = 2,
): Promise<string> => {
  try {
    logger.info("Creating repository fetch job", {
      repositoryId,
      provider,
      priority,
    });

    const job = await queueService.addJob(
      "repository-fetch",
      "fetch-repository",
      {
        repositoryId,
        provider,
        accessToken,
      },
      { priority },
    );

    logger.info("Repository fetch job created successfully", {
      repositoryId,
      provider,
      jobId: job.id,
    });

    return job.id as string;
  } catch (error) {
    logger.error("Failed to create repository fetch job", {
      error: error.message,
      stack: error.stack,
      repositoryId,
      provider,
    });

    throw error;
  }
};

/**
 * Process batch repository fetching job
 * @param job - BullMQ job containing batch repository fetching data
 * @param queueService - Queue service instance
 */
export const processBatchRepositoryFetchJob = async (
  job: Job,
  queueService: QueueService,
) => {
  try {
    const { repositoryIds, provider, accessToken } = job.data;

    logger.info("Processing batch repository fetch job", {
      jobId: job.id,
      repositoryCount: repositoryIds.length,
      provider,
    });

    // Validate required parameters
    if (
      !repositoryIds ||
      !Array.isArray(repositoryIds) ||
      repositoryIds.length === 0
    ) {
      throw new Error("Missing or invalid repositoryIds parameter");
    }

    if (!provider || !accessToken) {
      throw new Error("Missing required parameters: provider or accessToken");
    }

    const results: any[] = [];
    const errors: any[] = [];

    // Process each repository
    for (const repositoryId of repositoryIds) {
      try {
        const job = await queueService.addJob(
          "repository-fetch",
          "fetch-repository",
          {
            repositoryId,
            provider,
            accessToken,
          },
          { priority: 2 },
        );

        results.push({
          repositoryId,
          jobId: job.id,
        });
      } catch (repoError) {
        logger.error("Failed to queue individual repository fetch", {
          repositoryId,
          error: repoError.message,
        });

        errors.push({
          repositoryId,
          error: repoError.message,
        });
      }
    }

    logger.info("Batch repository fetch job completed", {
      jobId: job.id,
      successCount: results.length,
      errorCount: errors.length,
    });

    return {
      success: true,
      results,
      errors,
    };
  } catch (error) {
    logger.error("Batch repository fetch job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    throw error;
  }
};

export default {
  processRepositoryFetchJob,
  createRepositoryFetchJob,
  processBatchRepositoryFetchJob,
};
