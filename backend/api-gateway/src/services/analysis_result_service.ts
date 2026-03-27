import {
  AnalysisResult,
  AnalysisResultAttributes,
} from "../models/analysis_result";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "analysis-result-service" });

type CreateAnalysisResultInput = Pick<AnalysisResultAttributes, "candidateId"> &
  Partial<
    Omit<
      AnalysisResultAttributes,
      "id" | "candidateId" | "createdAt" | "updatedAt"
    >
  >;

export class AnalysisResultService {
  /**
   * Create a new analysis result
   * @param data - Analysis result data
   * @returns The created analysis result
   */
  static async createAnalysisResult(
    data: CreateAnalysisResultInput,
  ): Promise<AnalysisResult> {
    try {
      logger.info("Creating new analysis result", {
        candidateId: data.candidateId,
        type: data.type,
      });

      const analysisResult = await AnalysisResult.create(data);

      logger.info("Analysis result created successfully", {
        analysisResultId: analysisResult.id,
        candidateId: data.candidateId,
        type: data.type,
      });

      return analysisResult;
    } catch (error) {
      logger.error("Failed to create analysis result", {
        error: error.message,
        stack: error.stack,
        candidateId: data.candidateId,
        type: data.type,
      });

      throw error;
    }
  }

  /**
   * Get analysis result by ID
   * @param id - Analysis result ID
   * @returns The analysis result or null if not found
   */
  static async getAnalysisResultById(
    id: string,
  ): Promise<AnalysisResult | null> {
    try {
      logger.info("Fetching analysis result by ID", { id });

      const analysisResult = await AnalysisResult.findByPk(id);

      if (analysisResult) {
        logger.info("Analysis result fetched successfully", { id });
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
   * Get analysis results by candidate ID
   * @param candidateId - Candidate ID
   * @returns Array of analysis results
   */
  static async getAnalysisResultsByCandidateId(
    candidateId: string,
  ): Promise<AnalysisResult[]> {
    try {
      logger.info("Fetching analysis results by candidate ID", { candidateId });

      const analysisResults = await AnalysisResult.findAll({
        where: { candidateId },
        order: [["createdAt", "DESC"]],
      });

      logger.info("Analysis results fetched successfully", {
        candidateId,
        count: analysisResults.length,
      });

      return analysisResults;
    } catch (error) {
      logger.error("Failed to fetch analysis results by candidate ID", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });

      throw error;
    }
  }

  /**
   * Get analysis results by repository ID
   * @param repositoryId - Repository ID
   * @returns Array of analysis results
   */
  static async getAnalysisResultsByRepositoryId(
    repositoryId: string,
  ): Promise<AnalysisResult[]> {
    try {
      logger.info("Fetching analysis results by repository ID", {
        repositoryId,
      });

      const analysisResults = await AnalysisResult.findAll({
        where: { repositoryId },
        order: [["createdAt", "DESC"]],
      });

      logger.info("Analysis results fetched successfully", {
        repositoryId,
        count: analysisResults.length,
      });

      return analysisResults;
    } catch (error) {
      logger.error("Failed to fetch analysis results by repository ID", {
        error: error.message,
        stack: error.stack,
        repositoryId,
      });

      throw error;
    }
  }

  /**
   * Get analysis results by candidate ID and type
   * @param candidateId - Candidate ID
   * @param type - Analysis type
   * @returns Array of analysis results
   */
  static async getAnalysisResultsByCandidateIdAndType(
    candidateId: string,
    type: string,
  ): Promise<AnalysisResult[]> {
    try {
      logger.info("Fetching analysis results by candidate ID and type", {
        candidateId,
        type,
      });

      const analysisResults = await AnalysisResult.findAll({
        where: { candidateId, type },
        order: [["createdAt", "DESC"]],
      });

      logger.info("Analysis results fetched successfully", {
        candidateId,
        type,
        count: analysisResults.length,
      });

      return analysisResults;
    } catch (error) {
      logger.error(
        "Failed to fetch analysis results by candidate ID and type",
        {
          error: error.message,
          stack: error.stack,
          candidateId,
          type,
        },
      );

      throw error;
    }
  }

  /**
   * Update analysis result
   * @param id - Analysis result ID
   * @param data - Data to update
   * @returns The updated analysis result
   */
  static async updateAnalysisResult(
    id: string,
    data: Partial<AnalysisResultAttributes>,
  ): Promise<AnalysisResult | null> {
    try {
      logger.info("Updating analysis result", { id });

      const [updatedRows] = await AnalysisResult.update(data, {
        where: { id },
        returning: true,
      });

      if (updatedRows === 0) {
        logger.info("Analysis result not found for update", { id });
        return null;
      }

      const updatedAnalysisResult = await AnalysisResult.findByPk(id);

      logger.info("Analysis result updated successfully", { id });

      return updatedAnalysisResult;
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
   * @returns True if deleted, false if not found
   */
  static async deleteAnalysisResult(id: string): Promise<boolean> {
    try {
      logger.info("Deleting analysis result", { id });

      const deletedRows = await AnalysisResult.destroy({
        where: { id },
      });

      const deleted = deletedRows > 0;

      if (deleted) {
        logger.info("Analysis result deleted successfully", { id });
      } else {
        logger.info("Analysis result not found for deletion", { id });
      }

      return deleted;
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
   * Get analysis statistics by candidate ID
   * @param candidateId - Candidate ID
   * @returns Analysis statistics
   */
  static async getAnalysisStats(candidateId: string): Promise<any> {
    try {
      logger.info("Fetching analysis statistics for candidate", {
        candidateId,
      });

      const allResults = await AnalysisResult.findAll({
        where: { candidateId },
      });

      const completed = allResults.filter(
        (r) => r.status === "completed",
      ).length;
      const pending = allResults.filter((r) => r.status === "pending").length;
      const failed = allResults.filter((r) => r.status === "failed").length;

      // Count by type
      const typeCounts: { [key: string]: number } = {};
      allResults.forEach((result) => {
        const key = result.type || "unknown";
        typeCounts[key] = (typeCounts[key] || 0) + 1;
      });

      const byType = Object.entries(typeCounts).map(([type, count]) => ({
        type,
        count,
      }));

      const stats = {
        total: allResults.length,
        completed,
        pending,
        failed,
        byType,
      };

      logger.info("Analysis statistics fetched successfully", {
        candidateId,
        stats,
      });

      return stats;
    } catch (error) {
      logger.error("Failed to fetch analysis statistics", {
        error: error.message,
        stack: error.stack,
        candidateId,
      });

      throw error;
    }
  }
}
