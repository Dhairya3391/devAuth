import {
  AnalysisResult,
  AnalysisResultAttributes,
} from "../models/analysis_result";
import { Logger } from "@devauth/shared-utils";
import { QueueService } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "analysis-result-service" });

export interface AnalysisResultServiceOptions {
  queueService: QueueService;
}

export class AnalysisResultService {
  private queueService: QueueService;

  constructor(options: AnalysisResultServiceOptions) {
    this.queueService = options.queueService;
  }

  /**
   * Create a new analysis result record
   * @param analysisData - Analysis result data
   * @returns Created analysis result
   */
  public async createAnalysisResult(
    analysisData: AnalysisResultAttributes,
  ): Promise<AnalysisResult> {
    try {
      logger.info("Creating new analysis result", {
        candidateId: analysisData.candidateId,
        status: analysisData.status,
      });

      const analysisResult = await AnalysisResult.create(analysisData);
      logger.info("Analysis result created successfully", {
        analysisResultId: analysisResult.id,
      });

      return analysisResult;
    } catch (error) {
      logger.error("Failed to create analysis result", {
        error: error.message,
        stack: error.stack,
        candidateId: analysisData.candidateId,
      });
      throw error;
    }
  }

  /**
   * Get analysis result by ID
   * @param id - Analysis result ID
   * @returns Analysis result or null if not found
   */
  public async getAnalysisResultById(
    id: string,
  ): Promise<AnalysisResult | null> {
    try {
      logger.info("Fetching analysis result by ID", { id });

      const analysisResult = await AnalysisResult.findByPk(id);
      if (analysisResult) {
        logger.info("Analysis result found", { id: analysisResult.id });
      } else {
        logger.info("Analysis result not found", { id });
      }

      return analysisResult;
    } catch (error) {
      logger.error("Failed to fetch analysis result by ID", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Get analysis results for a candidate
   * @param candidateId - Candidate ID
   * @returns Array of analysis results
   */
  public async getAnalysisResultsByCandidate(
    candidateId: string,
  ): Promise<AnalysisResult[]> {
    try {
      logger.info("Fetching analysis results for candidate", { candidateId });

      const analysisResults = await AnalysisResult.findAll({
        where: {
          candidateId,
        },
        order: [["createdAt", "DESC"]],
      });

      logger.info("Analysis results fetched for candidate", {
        candidateId,
        count: analysisResults.length,
      });

      return analysisResults;
    } catch (error) {
      logger.error("Failed to fetch analysis results for candidate", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });
      throw error;
    }
  }

  /**
   * Update analysis result
   * @param id - Analysis result ID
   * @param updateData - Data to update
   * @returns Updated analysis result
   */
  public async updateAnalysisResult(
    id: string,
    updateData: Partial<AnalysisResultAttributes>,
  ): Promise<AnalysisResult | null> {
    try {
      logger.info("Updating analysis result", { id });

      const [updatedRows] = await AnalysisResult.update(updateData, {
        where: { id },
        returning: true,
      });

      if (updatedRows > 0) {
        const updatedAnalysisResult = await AnalysisResult.findByPk(id);
        logger.info("Analysis result updated successfully", { id });
        return updatedAnalysisResult;
      } else {
        logger.info("Analysis result not found for update", { id });
        return null;
      }
    } catch (error) {
      logger.error("Failed to update analysis result", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Delete analysis result
   * @param id - Analysis result ID
   * @returns Boolean indicating success
   */
  public async deleteAnalysisResult(id: string): Promise<boolean> {
    try {
      logger.info("Deleting analysis result", { id });

      const deletedRows = await AnalysisResult.destroy({
        where: { id },
      });

      const success = deletedRows > 0;
      if (success) {
        logger.info("Analysis result deleted successfully", { id });
      } else {
        logger.info("Analysis result not found for deletion", { id });
      }

      return success;
    } catch (error) {
      logger.error("Failed to delete analysis result", {
        error: error.message,
        stack: error.stack,
        id,
      });
      throw error;
    }
  }

  /**
   * Queue analysis job
   * @param candidateId - Candidate ID
   * @param repositoryIds - Repository IDs to analyze
   * @param priority - Job priority (1-3, where 1 is highest)
   * @returns Job ID
   */
  public async queueAnalysisJob(
    candidateId: string,
    repositoryIds: string[],
    priority: number = 2,
  ): Promise<string> {
    try {
      logger.info("Queueing analysis job", {
        candidateId,
        repositoryCount: repositoryIds.length,
        priority,
      });

      const job = await this.queueService.addJob(
        "code-analysis",
        "analyze-candidate",
        { candidateId, repositoryIds },
        { priority },
      );

      logger.info("Analysis job queued successfully", {
        candidateId,
        jobId: job.id,
      });

      return job.id as string;
    } catch (error) {
      logger.error("Failed to queue analysis job", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });
      throw error;
    }
  }

  /**
   * Get analysis statistics
   * @param candidateId - Candidate ID
   * @returns Analysis statistics
   */
  public async getAnalysisStats(candidateId: string): Promise<any> {
    try {
      logger.info("Getting analysis statistics", { candidateId });

      const total = await AnalysisResult.count({
        where: { candidateId },
      });

      const byStatus = await AnalysisResult.findAll({
        where: { candidateId },
        attributes: [
          "status",
          [
            AnalysisResult.sequelize!.fn(
              "COUNT",
              AnalysisResult.sequelize!.col("status"),
            ),
            "count",
          ],
        ],
        group: ["status"],
      });

      const latest = await AnalysisResult.findOne({
        where: { candidateId },
        order: [["createdAt", "DESC"]],
      });

      const stats = {
        total,
        byStatus: byStatus.map((item: any) => ({
          status: item.status,
          count: parseInt(item.getDataValue("count")),
        })),
        latest: latest
          ? {
              id: latest.id,
              status: latest.status,
              createdAt: latest.createdAt,
            }
          : null,
      };

      logger.info("Analysis statistics retrieved", { candidateId, stats });
      return stats;
    } catch (error) {
      logger.error("Failed to get analysis statistics", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });
      throw error;
    }
  }

  /**
   * Get average scores across all analysis results for a candidate
   * @param candidateId - Candidate ID
   * @returns Average scores
   */
  public async getAverageScores(candidateId: string): Promise<any> {
    try {
      logger.info("Getting average scores", { candidateId });

      const averages = await AnalysisResult.findOne({
        where: { candidateId, status: "completed" },
        attributes: [
          [
            AnalysisResult.sequelize!.fn(
              "AVG",
              AnalysisResult.sequelize!.col("authenticity_score"),
            ),
            "avgAuthenticity",
          ],
          [
            AnalysisResult.sequelize!.fn(
              "AVG",
              AnalysisResult.sequelize!.col("technical_debt_score"),
            ),
            "avgTechnicalDebt",
          ],
          [
            AnalysisResult.sequelize!.fn(
              "AVG",
              AnalysisResult.sequelize!.col("security_vulnerability_score"),
            ),
            "avgSecurity",
          ],
          [
            AnalysisResult.sequelize!.fn(
              "AVG",
              AnalysisResult.sequelize!.col("collaboration_score"),
            ),
            "avgCollaboration",
          ],
          [
            AnalysisResult.sequelize!.fn(
              "AVG",
              AnalysisResult.sequelize!.col("confidence_score"),
            ),
            "avgConfidence",
          ],
        ],
      });

      const parseAverageScore = (field: string): number => {
        if (!averages) {
          return 0;
        }

        const rawValue = averages.get(field) as
          | number
          | string
          | null
          | undefined;

        if (typeof rawValue === "number") {
          return Number.isFinite(rawValue) ? rawValue : 0;
        }

        if (typeof rawValue === "string") {
          const parsedValue = parseFloat(rawValue);
          return Number.isFinite(parsedValue) ? parsedValue : 0;
        }

        return 0;
      };

      const scores = {
        authenticity: parseAverageScore("avgAuthenticity"),
        technicalDebt: parseAverageScore("avgTechnicalDebt"),
        security: parseAverageScore("avgSecurity"),
        collaboration: parseAverageScore("avgCollaboration"),
        confidence: parseAverageScore("avgConfidence"),
      };

      logger.info("Average scores retrieved", { candidateId, scores });
      return scores;
    } catch (error) {
      logger.error("Failed to get average scores", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });
      throw error;
    }
  }
}

export default AnalysisResultService;
