import {
  CandidatePipeline,
  CandidatePipelineAttributes,
} from "../models/candidate_pipeline";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "candidate-pipeline-service" });

export class CandidatePipelineService {
  /**
   * Create a new candidate pipeline
   * @param pipelineData - Pipeline data to create
   * @returns The created pipeline
   */
  static async createPipeline(
    pipelineData: CandidatePipelineAttributes,
  ): Promise<CandidatePipeline> {
    try {
      logger.info("Creating new candidate pipeline", {
        organizationId: pipelineData.organizationId,
        name: pipelineData.name,
      });

      const pipeline = await CandidatePipeline.create(pipelineData);

      logger.info("Candidate pipeline created successfully", {
        pipelineId: pipeline.id,
        organizationId: pipeline.organizationId,
      });

      return pipeline;
    } catch (error) {
      logger.error("Failed to create candidate pipeline", {
        error: (error as Error).message,
        organizationId: pipelineData.organizationId,
      });
      throw error;
    }
  }

  /**
   * Get a pipeline by ID
   * @param id - Pipeline ID
   * @returns The pipeline or null if not found
   */
  static async getPipelineById(id: string): Promise<CandidatePipeline | null> {
    try {
      logger.info("Fetching candidate pipeline by ID", { pipelineId: id });

      const pipeline = await CandidatePipeline.findByPk(id);

      if (pipeline) {
        logger.info("Candidate pipeline found", { pipelineId: pipeline.id });
      } else {
        logger.info("Candidate pipeline not found", { pipelineId: id });
      }

      return pipeline;
    } catch (error) {
      logger.error("Failed to fetch candidate pipeline by ID", {
        error: (error as Error).message,
        pipelineId: id,
      });
      throw error;
    }
  }

  /**
   * Get pipelines by organization ID
   * @param organizationId - Organization ID
   * @returns Array of pipelines
   */
  static async getPipelinesByOrganizationId(
    organizationId: string,
  ): Promise<CandidatePipeline[]> {
    try {
      logger.info("Fetching candidate pipelines by organization ID", {
        organizationId,
      });

      const pipelines = await CandidatePipeline.findAll({
        where: { organizationId },
      });

      logger.info("Candidate pipelines fetched successfully", {
        organizationId,
        count: pipelines.length,
      });

      return pipelines;
    } catch (error) {
      logger.error("Failed to fetch candidate pipelines by organization ID", {
        error: (error as Error).message,
        organizationId,
      });
      throw error;
    }
  }

  /**
   * Update a pipeline
   * @param id - Pipeline ID
   * @param updateData - Data to update
   * @returns The updated pipeline
   */
  static async updatePipeline(
    id: string,
    updateData: Partial<CandidatePipelineAttributes>,
  ): Promise<CandidatePipeline | null> {
    try {
      logger.info("Updating candidate pipeline", { pipelineId: id });

      const [updatedRowsCount] = await CandidatePipeline.update(updateData, {
        where: { id },
        returning: true,
      });

      if (updatedRowsCount === 0) {
        logger.info("Candidate pipeline not found for update", {
          pipelineId: id,
        });
        return null;
      }

      const updatedPipeline = await CandidatePipeline.findByPk(id);

      logger.info("Candidate pipeline updated successfully", {
        pipelineId: id,
      });

      return updatedPipeline;
    } catch (error) {
      logger.error("Failed to update candidate pipeline", {
        error: (error as Error).message,
        pipelineId: id,
      });
      throw error;
    }
  }

  /**
   * Delete a pipeline
   * @param id - Pipeline ID
   * @returns Boolean indicating success
   */
  static async deletePipeline(id: string): Promise<boolean> {
    try {
      logger.info("Deleting candidate pipeline", { pipelineId: id });

      const deletedRowsCount = await CandidatePipeline.destroy({
        where: { id },
      });

      const success = deletedRowsCount > 0;

      if (success) {
        logger.info("Candidate pipeline deleted successfully", {
          pipelineId: id,
        });
      } else {
        logger.info("Candidate pipeline not found for deletion", {
          pipelineId: id,
        });
      }

      return success;
    } catch (error) {
      logger.error("Failed to delete candidate pipeline", {
        error: (error as Error).message,
        pipelineId: id,
      });
      throw error;
    }
  }

  /**
   * Get pipelines created by a specific user
   * @param createdBy - User ID
   * @returns Array of pipelines
   */
  static async getPipelinesByCreator(
    createdBy: string,
  ): Promise<CandidatePipeline[]> {
    try {
      logger.info("Fetching candidate pipelines by creator", { createdBy });

      const pipelines = await CandidatePipeline.findAll({
        where: { createdBy },
      });

      logger.info("Candidate pipelines fetched by creator", {
        createdBy,
        count: pipelines.length,
      });

      return pipelines;
    } catch (error) {
      logger.error("Failed to fetch candidate pipelines by creator", {
        error: (error as Error).message,
        createdBy,
      });
      throw error;
    }
  }
}

export default CandidatePipelineService;
