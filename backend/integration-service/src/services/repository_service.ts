import { Repository, RepositoryAttributes } from "../models/repository";
import { Logger } from "@devauth/shared-utils";
import { QueueService } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "repository-service" });

export interface RepositoryServiceOptions {
  queueService: QueueService;
}

export class RepositoryService {
  private queueService: QueueService;

  constructor(options: RepositoryServiceOptions) {
    this.queueService = options.queueService;
  }

  /**
   * Create a new repository record
   * @param repositoryData - Repository data
   * @returns Created repository
   */
  public async createRepository(
    repositoryData: RepositoryAttributes,
  ): Promise<Repository> {
    try {
      logger.info("Creating new repository", {
        candidateId: repositoryData.candidateId,
        provider: repositoryData.provider,
        name: repositoryData.name,
      });

      const repository = await Repository.create(repositoryData);
      logger.info("Repository created successfully", {
        repositoryId: repository.id,
      });

      return repository;
    } catch (error) {
      logger.error("Failed to create repository", {
        error: error.message,
        stack: error.stack,
        candidateId: repositoryData.candidateId,
        provider: repositoryData.provider,
      });
      throw error;
    }
  }

  /**
   * Get repository by ID
   * @param id - Repository ID
   * @returns Repository or null if not found
   */
  public async getRepositoryById(id: string): Promise<Repository | null> {
    try {
      logger.info("Fetching repository by ID", { id });

      const repository = await Repository.findByPk(id);
      if (repository) {
        logger.info("Repository found", { id: repository.id });
      } else {
        logger.info("Repository not found", { id });
      }

      return repository;
    } catch (error) {
      logger.error("Failed to fetch repository by ID", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Get repository by provider and provider ID
   * @param candidateId - Candidate ID
   * @param provider - Provider name (github, gitlab, bitbucket)
   * @param providerId - Provider-specific ID
   * @returns Repository or null if not found
   */
  public async getRepositoryByProviderId(
    candidateId: string,
    provider: string,
    providerId: string,
  ): Promise<Repository | null> {
    try {
      logger.info("Fetching repository by provider ID", {
        candidateId,
        provider,
        providerId,
      });

      const repository = await Repository.findOne({
        where: {
          candidateId,
          provider,
          providerId,
        },
      });

      if (repository) {
        logger.info("Repository found by provider ID", { id: repository.id });
      } else {
        logger.info("Repository not found by provider ID", {
          candidateId,
          provider,
          providerId,
        });
      }

      return repository;
    } catch (error) {
      logger.error("Failed to fetch repository by provider ID", {
        error: error.message,
        stack: error.stack,
        candidateId,
        provider,
        providerId,
      });
      throw error;
    }
  }

  /**
   * Get all repositories for a candidate
   * @param candidateId - Candidate ID
   * @returns Array of repositories
   */
  public async getRepositoriesByCandidate(
    candidateId: string,
  ): Promise<Repository[]> {
    try {
      logger.info("Fetching repositories for candidate", { candidateId });

      const repositories = await Repository.findAll({
        where: {
          candidateId,
        },
        order: [["createdAt", "DESC"]],
      });

      logger.info("Repositories fetched for candidate", {
        candidateId,
        count: repositories.length,
      });

      return repositories;
    } catch (error) {
      logger.error("Failed to fetch repositories for candidate", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });
      throw error;
    }
  }

  /**
   * Update repository
   * @param id - Repository ID
   * @param updateData - Data to update
   * @returns Updated repository
   */
  public async updateRepository(
    id: string,
    updateData: Partial<RepositoryAttributes>,
  ): Promise<Repository | null> {
    try {
      logger.info("Updating repository", { id });

      const [updatedRows] = await Repository.update(updateData, {
        where: { id },
        returning: true,
      });

      if (updatedRows > 0) {
        const updatedRepository = await Repository.findByPk(id);
        logger.info("Repository updated successfully", { id });
        return updatedRepository;
      } else {
        logger.info("Repository not found for update", { id });
        return null;
      }
    } catch (error) {
      logger.error("Failed to update repository", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Update repository analysis timestamp
   * @param id - Repository ID
   * @returns Updated repository
   */
  public async updateAnalysisTimestamp(id: string): Promise<Repository | null> {
    try {
      logger.info("Updating repository analysis timestamp", { id });

      const updatedRepository = await this.updateRepository(id, {
        lastAnalyzed: new Date(),
      });

      if (updatedRepository) {
        logger.info("Repository analysis timestamp updated", { id });
      } else {
        logger.info("Repository not found for analysis timestamp update", {
          id,
        });
      }

      return updatedRepository;
    } catch (error) {
      logger.error("Failed to update repository analysis timestamp", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Delete repository
   * @param id - Repository ID
   * @returns Boolean indicating success
   */
  public async deleteRepository(id: string): Promise<boolean> {
    try {
      logger.info("Deleting repository", { id });

      const deletedRows = await Repository.destroy({
        where: { id },
      });

      const success = deletedRows > 0;
      if (success) {
        logger.info("Repository deleted successfully", { id });
      } else {
        logger.info("Repository not found for deletion", { id });
      }

      return success;
    } catch (error) {
      logger.error("Failed to delete repository", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Queue repository for analysis
   * @param repositoryId - Repository ID
   * @param priority - Job priority (1-3, where 1 is highest)
   * @returns Job ID
   */
  public async queueRepositoryForAnalysis(
    repositoryId: string,
    priority: number = 2,
  ): Promise<string> {
    try {
      logger.info("Queueing repository for analysis", {
        repositoryId,
        priority,
      });

      const job = await this.queueService.addJob(
        "repository-analysis",
        "analyze-repository",
        { repositoryId },
        { priority },
      );

      logger.info("Repository queued for analysis", {
        repositoryId,
        jobId: job.id,
      });

      return job.id as string;
    } catch (error) {
      logger.error("Failed to queue repository for analysis", {
        error: error.message,
        stack: error.stack,
        repositoryId,
      });
      throw error;
    }
  }

  /**
   * Get repository statistics
   * @param candidateId - Candidate ID
   * @returns Repository statistics
   */
  public async getRepositoryStats(candidateId: string): Promise<any> {
    try {
      logger.info("Getting repository statistics", { candidateId });

      const total = await Repository.count({
        where: { candidateId },
      });

      const byProvider = await Repository.findAll({
        where: { candidateId },
        attributes: [
          "provider",
          [
            Repository.sequelize!.fn(
              "COUNT",
              Repository.sequelize!.col("provider"),
            ),
            "count",
          ],
        ],
        group: ["provider"],
      });

      const privateCount = await Repository.count({
        where: { candidateId, isPrivate: true },
      });

      const publicCount = total - privateCount;

      const stats = {
        total,
        private: privateCount,
        public: publicCount,
        byProvider: byProvider.map((item: any) => ({
          provider: item.provider,
          count: parseInt(item.getDataValue("count")),
        })),
      };

      logger.info("Repository statistics retrieved", { candidateId, stats });
      return stats;
    } catch (error) {
      logger.error("Failed to get repository statistics", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });
      throw error;
    }
  }
}

export default RepositoryService;
