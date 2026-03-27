import {
  PipelineCandidate,
  PipelineCandidateAttributes,
} from "../models/pipeline_candidate";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "pipeline-candidate-service" });

export class PipelineCandidateService {
  /**
   * Add a candidate to a pipeline
   * @param pipelineCandidateData - Pipeline candidate data to create
   * @returns The created pipeline candidate
   */
  static async addCandidateToPipeline(
    pipelineCandidateData: PipelineCandidateAttributes,
  ): Promise<PipelineCandidate> {
    try {
      logger.info("Adding candidate to pipeline", {
        pipelineId: pipelineCandidateData.pipelineId,
        candidateId: pipelineCandidateData.candidateId,
      });

      // Check if candidate is already in pipeline
      const existing = await PipelineCandidate.findOne({
        where: {
          pipelineId: pipelineCandidateData.pipelineId,
          candidateId: pipelineCandidateData.candidateId,
        },
      });

      if (existing) {
        logger.info("Candidate already exists in pipeline", {
          pipelineId: pipelineCandidateData.pipelineId,
          candidateId: pipelineCandidateData.candidateId,
          existingId: existing.id,
        });
        return existing;
      }

      const pipelineCandidate = await PipelineCandidate.create(
        pipelineCandidateData,
      );

      logger.info("Candidate added to pipeline successfully", {
        pipelineCandidateId: pipelineCandidate.id,
        pipelineId: pipelineCandidate.pipelineId,
        candidateId: pipelineCandidate.candidateId,
      });

      return pipelineCandidate;
    } catch (error) {
      logger.error("Failed to add candidate to pipeline", {
        error: (error as Error).message,
        pipelineId: pipelineCandidateData.pipelineId,
        candidateId: pipelineCandidateData.candidateId,
      });
      throw error;
    }
  }

  /**
   * Get a pipeline candidate by ID
   * @param id - Pipeline candidate ID
   * @returns The pipeline candidate or null if not found
   */
  static async getPipelineCandidateById(
    id: string,
  ): Promise<PipelineCandidate | null> {
    try {
      logger.info("Fetching pipeline candidate by ID", {
        pipelineCandidateId: id,
      });

      const pipelineCandidate = await PipelineCandidate.findByPk(id);

      if (pipelineCandidate) {
        logger.info("Pipeline candidate found", {
          pipelineCandidateId: pipelineCandidate.id,
        });
      } else {
        logger.info("Pipeline candidate not found", {
          pipelineCandidateId: id,
        });
      }

      return pipelineCandidate;
    } catch (error) {
      logger.error("Failed to fetch pipeline candidate by ID", {
        error: (error as Error).message,
        pipelineCandidateId: id,
      });
      throw error;
    }
  }

  /**
   * Get pipeline candidates by pipeline ID
   * @param pipelineId - Pipeline ID
   * @returns Array of pipeline candidates
   */
  static async getPipelineCandidatesByPipelineId(
    pipelineId: string,
  ): Promise<PipelineCandidate[]> {
    try {
      logger.info("Fetching pipeline candidates by pipeline ID", {
        pipelineId,
      });

      const pipelineCandidates = await PipelineCandidate.findAll({
        where: { pipelineId },
      });

      logger.info("Pipeline candidates fetched successfully", {
        pipelineId,
        count: pipelineCandidates.length,
      });

      return pipelineCandidates;
    } catch (error) {
      logger.error("Failed to fetch pipeline candidates by pipeline ID", {
        error: (error as Error).message,
        pipelineId,
      });
      throw error;
    }
  }

  /**
   * Get pipeline candidates by candidate ID
   * @param candidateId - Candidate ID
   * @returns Array of pipeline candidates
   */
  static async getPipelineCandidatesByCandidateId(
    candidateId: string,
  ): Promise<PipelineCandidate[]> {
    try {
      logger.info("Fetching pipeline candidates by candidate ID", {
        candidateId,
      });

      const pipelineCandidates = await PipelineCandidate.findAll({
        where: { candidateId },
      });

      logger.info("Pipeline candidates fetched successfully", {
        candidateId,
        count: pipelineCandidates.length,
      });

      return pipelineCandidates;
    } catch (error) {
      logger.error("Failed to fetch pipeline candidates by candidate ID", {
        error: (error as Error).message,
        candidateId,
      });
      throw error;
    }
  }

  /**
   * Update a pipeline candidate
   * @param id - Pipeline candidate ID
   * @param updateData - Data to update
   * @returns The updated pipeline candidate
   */
  static async updatePipelineCandidate(
    id: string,
    updateData: Partial<PipelineCandidateAttributes>,
  ): Promise<PipelineCandidate | null> {
    try {
      logger.info("Updating pipeline candidate", { pipelineCandidateId: id });

      const [updatedRowsCount] = await PipelineCandidate.update(updateData, {
        where: { id },
        returning: true,
      });

      if (updatedRowsCount === 0) {
        logger.info("Pipeline candidate not found for update", {
          pipelineCandidateId: id,
        });
        return null;
      }

      const updatedPipelineCandidate = await PipelineCandidate.findByPk(id);

      logger.info("Pipeline candidate updated successfully", {
        pipelineCandidateId: id,
      });

      return updatedPipelineCandidate;
    } catch (error) {
      logger.error("Failed to update pipeline candidate", {
        error: (error as Error).message,
        pipelineCandidateId: id,
      });
      throw error;
    }
  }

  /**
   * Remove a candidate from a pipeline
   * @param id - Pipeline candidate ID
   * @returns Boolean indicating success
   */
  static async removeCandidateFromPipeline(id: string): Promise<boolean> {
    try {
      logger.info("Removing candidate from pipeline", {
        pipelineCandidateId: id,
      });

      const deletedRowsCount = await PipelineCandidate.destroy({
        where: { id },
      });

      const success = deletedRowsCount > 0;

      if (success) {
        logger.info("Candidate removed from pipeline successfully", {
          pipelineCandidateId: id,
        });
      } else {
        logger.info("Pipeline candidate not found for removal", {
          pipelineCandidateId: id,
        });
      }

      return success;
    } catch (error) {
      logger.error("Failed to remove candidate from pipeline", {
        error: (error as Error).message,
        pipelineCandidateId: id,
      });
      throw error;
    }
  }

  /**
   * Move a candidate to a different stage in the pipeline
   * @param id - Pipeline candidate ID
   * @param stageId - New stage ID
   * @returns The updated pipeline candidate
   */
  static async moveCandidateToStage(
    id: string,
    stageId: string,
  ): Promise<PipelineCandidate | null> {
    try {
      logger.info("Moving candidate to different stage", {
        pipelineCandidateId: id,
        stageId,
      });

      const [updatedRowsCount] = await PipelineCandidate.update(
        { stageId },
        {
          where: { id },
          returning: true,
        },
      );

      if (updatedRowsCount === 0) {
        logger.info("Pipeline candidate not found for stage update", {
          pipelineCandidateId: id,
        });
        return null;
      }

      const updatedPipelineCandidate = await PipelineCandidate.findByPk(id);

      logger.info("Candidate moved to stage successfully", {
        pipelineCandidateId: id,
        stageId,
      });

      return updatedPipelineCandidate;
    } catch (error) {
      logger.error("Failed to move candidate to stage", {
        error: (error as Error).message,
        pipelineCandidateId: id,
        stageId,
      });
      throw error;
    }
  }

  /**
   * Get pipeline candidates by stage ID
   * @param stageId - Stage ID
   * @returns Array of pipeline candidates
   */
  static async getPipelineCandidatesByStageId(
    stageId: string,
  ): Promise<PipelineCandidate[]> {
    try {
      logger.info("Fetching pipeline candidates by stage ID", { stageId });

      const pipelineCandidates = await PipelineCandidate.findAll({
        where: { stageId },
      });

      logger.info("Pipeline candidates fetched by stage ID", {
        stageId,
        count: pipelineCandidates.length,
      });

      return pipelineCandidates;
    } catch (error) {
      logger.error("Failed to fetch pipeline candidates by stage ID", {
        error: (error as Error).message,
        stageId,
      });
      throw error;
    }
  }
}

export default PipelineCandidateService;
