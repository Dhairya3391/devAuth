import {
  PipelineStage,
  PipelineStageAttributes,
} from "../models/pipeline_stage";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "pipeline-stage-service" });

export class PipelineStageService {
  /**
   * Create a new pipeline stage
   * @param stageData - Stage data to create
   * @returns The created stage
   */
  static async createStage(
    stageData: PipelineStageAttributes,
  ): Promise<PipelineStage> {
    try {
      logger.info("Creating new pipeline stage", {
        pipelineId: stageData.pipelineId,
        name: stageData.name,
      });

      const stage = await PipelineStage.create(stageData);

      logger.info("Pipeline stage created successfully", {
        stageId: stage.id,
        pipelineId: stage.pipelineId,
      });

      return stage;
    } catch (error) {
      logger.error("Failed to create pipeline stage", {
        error: (error as Error).message,
        pipelineId: stageData.pipelineId,
      });
      throw error;
    }
  }

  /**
   * Get a stage by ID
   * @param id - Stage ID
   * @returns The stage or null if not found
   */
  static async getStageById(id: string): Promise<PipelineStage | null> {
    try {
      logger.info("Fetching pipeline stage by ID", { stageId: id });

      const stage = await PipelineStage.findByPk(id);

      if (stage) {
        logger.info("Pipeline stage found", { stageId: stage.id });
      } else {
        logger.info("Pipeline stage not found", { stageId: id });
      }

      return stage;
    } catch (error) {
      logger.error("Failed to fetch pipeline stage by ID", {
        error: (error as Error).message,
        stageId: id,
      });
      throw error;
    }
  }

  /**
   * Get stages by pipeline ID
   * @param pipelineId - Pipeline ID
   * @returns Array of stages
   */
  static async getStagesByPipelineId(
    pipelineId: string,
  ): Promise<PipelineStage[]> {
    try {
      logger.info("Fetching pipeline stages by pipeline ID", { pipelineId });

      const stages = await PipelineStage.findAll({
        where: { pipelineId },
        order: [["orderIndex", "ASC"]],
      });

      logger.info("Pipeline stages fetched successfully", {
        pipelineId,
        count: stages.length,
      });

      return stages;
    } catch (error) {
      logger.error("Failed to fetch pipeline stages by pipeline ID", {
        error: (error as Error).message,
        pipelineId,
      });
      throw error;
    }
  }

  /**
   * Update a stage
   * @param id - Stage ID
   * @param updateData - Data to update
   * @returns The updated stage
   */
  static async updateStage(
    id: string,
    updateData: Partial<PipelineStageAttributes>,
  ): Promise<PipelineStage | null> {
    try {
      logger.info("Updating pipeline stage", { stageId: id });

      const [updatedRowsCount] = await PipelineStage.update(updateData, {
        where: { id },
        returning: true,
      });

      if (updatedRowsCount === 0) {
        logger.info("Pipeline stage not found for update", { stageId: id });
        return null;
      }

      const updatedStage = await PipelineStage.findByPk(id);

      logger.info("Pipeline stage updated successfully", { stageId: id });

      return updatedStage;
    } catch (error) {
      logger.error("Failed to update pipeline stage", {
        error: (error as Error).message,
        stageId: id,
      });
      throw error;
    }
  }

  /**
   * Delete a stage
   * @param id - Stage ID
   * @returns Boolean indicating success
   */
  static async deleteStage(id: string): Promise<boolean> {
    try {
      logger.info("Deleting pipeline stage", { stageId: id });

      const deletedRowsCount = await PipelineStage.destroy({
        where: { id },
      });

      const success = deletedRowsCount > 0;

      if (success) {
        logger.info("Pipeline stage deleted successfully", { stageId: id });
      } else {
        logger.info("Pipeline stage not found for deletion", { stageId: id });
      }

      return success;
    } catch (error) {
      logger.error("Failed to delete pipeline stage", {
        error: (error as Error).message,
        stageId: id,
      });
      throw error;
    }
  }

  /**
   * Reorder stages in a pipeline
   * @param pipelineId - Pipeline ID
   * @param stageOrder - Array of stage IDs in the desired order
   * @returns Boolean indicating success
   */
  static async reorderStages(
    pipelineId: string,
    stageOrder: string[],
  ): Promise<boolean> {
    try {
      logger.info("Reordering pipeline stages", {
        pipelineId,
        stageCount: stageOrder.length,
      });

      // Update order index for each stage
      for (let i = 0; i < stageOrder.length; i++) {
        await PipelineStage.update(
          { orderIndex: i },
          { where: { id: stageOrder[i], pipelineId } },
        );
      }

      logger.info("Pipeline stages reordered successfully", { pipelineId });

      return true;
    } catch (error) {
      logger.error("Failed to reorder pipeline stages", {
        error: (error as Error).message,
        pipelineId,
      });
      throw error;
    }
  }
}

export default PipelineStageService;
