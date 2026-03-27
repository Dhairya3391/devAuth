import { CandidatePipelineService } from "../services/candidate_pipeline_service";
import { PipelineStageService } from "../services/pipeline_stage_service";
import { PipelineCandidateService } from "../services/pipeline_candidate_service";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "graphql-resolvers" });

export const pipelineResolvers = {
  Query: {
    getPipeline: async (_: any, { id }: { id: string }) => {
      try {
        logger.info("GraphQL: Fetching pipeline by ID", { pipelineId: id });

        const pipeline = await CandidatePipelineService.getPipelineById(id);

        if (!pipeline) {
          return {
            success: false,
            message: "Pipeline not found",
            data: null,
          };
        }

        return {
          success: true,
          message: "Pipeline fetched successfully",
          data: pipeline,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch pipeline", {
          error: (error as Error).message,
          pipelineId: id,
        });

        return {
          success: false,
          message: "Failed to fetch pipeline",
          data: null,
        };
      }
    },

    getPipelines: async (
      _: any,
      { organizationId }: { organizationId: string },
    ) => {
      try {
        logger.info("GraphQL: Fetching pipelines by organization ID", {
          organizationId,
        });

        const pipelines =
          await CandidatePipelineService.getPipelinesByOrganizationId(
            organizationId,
          );

        return {
          success: true,
          message: "Pipelines fetched successfully",
          data: pipelines,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch pipelines", {
          error: (error as Error).message,
          organizationId,
        });

        return {
          success: false,
          message: "Failed to fetch pipelines",
          data: [],
        };
      }
    },

    getPipelineStages: async (
      _: any,
      { pipelineId }: { pipelineId: string },
    ) => {
      try {
        logger.info("GraphQL: Fetching pipeline stages by pipeline ID", {
          pipelineId,
        });

        const stages =
          await PipelineStageService.getStagesByPipelineId(pipelineId);

        return {
          success: true,
          message: "Pipeline stages fetched successfully",
          data: stages,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch pipeline stages", {
          error: (error as Error).message,
          pipelineId,
        });

        return {
          success: false,
          message: "Failed to fetch pipeline stages",
          data: [],
        };
      }
    },

    getPipelineCandidates: async (
      _: any,
      { pipelineId }: { pipelineId: string },
    ) => {
      try {
        logger.info("GraphQL: Fetching pipeline candidates by pipeline ID", {
          pipelineId,
        });

        const candidates =
          await PipelineCandidateService.getPipelineCandidatesByPipelineId(
            pipelineId,
          );

        return {
          success: true,
          message: "Pipeline candidates fetched successfully",
          data: candidates,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch pipeline candidates", {
          error: (error as Error).message,
          pipelineId,
        });

        return {
          success: false,
          message: "Failed to fetch pipeline candidates",
          data: [],
        };
      }
    },
  },

  Mutation: {
    createPipeline: async (_: any, { input }: { input: any }) => {
      try {
        logger.info("GraphQL: Creating new pipeline", {
          organizationId: input.organizationId,
        });

        const pipeline = await CandidatePipelineService.createPipeline(input);

        return {
          success: true,
          message: "Pipeline created successfully",
          data: pipeline,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to create pipeline", {
          error: (error as Error).message,
          organizationId: input.organizationId,
        });

        return {
          success: false,
          message: "Failed to create pipeline",
          data: null,
        };
      }
    },

    updatePipeline: async (
      _: any,
      { id, input }: { id: string; input: any },
    ) => {
      try {
        logger.info("GraphQL: Updating pipeline", { pipelineId: id });

        const pipeline = await CandidatePipelineService.updatePipeline(
          id,
          input,
        );

        if (!pipeline) {
          return {
            success: false,
            message: "Pipeline not found",
            data: null,
          };
        }

        return {
          success: true,
          message: "Pipeline updated successfully",
          data: pipeline,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to update pipeline", {
          error: (error as Error).message,
          pipelineId: id,
        });

        return {
          success: false,
          message: "Failed to update pipeline",
          data: null,
        };
      }
    },

    deletePipeline: async (_: any, { id }: { id: string }) => {
      try {
        logger.info("GraphQL: Deleting pipeline", { pipelineId: id });

        const success = await CandidatePipelineService.deletePipeline(id);

        if (!success) {
          return {
            success: false,
            message: "Pipeline not found",
          };
        }

        return {
          success: true,
          message: "Pipeline deleted successfully",
        };
      } catch (error) {
        logger.error("GraphQL: Failed to delete pipeline", {
          error: (error as Error).message,
          pipelineId: id,
        });

        return {
          success: false,
          message: "Failed to delete pipeline",
        };
      }
    },

    createPipelineStage: async (_: any, { input }: { input: any }) => {
      try {
        logger.info("GraphQL: Creating new pipeline stage", {
          pipelineId: input.pipelineId,
        });

        const stage = await PipelineStageService.createStage(input);

        return {
          success: true,
          message: "Pipeline stage created successfully",
          data: stage,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to create pipeline stage", {
          error: (error as Error).message,
          pipelineId: input.pipelineId,
        });

        return {
          success: false,
          message: "Failed to create pipeline stage",
          data: null,
        };
      }
    },

    updatePipelineStage: async (
      _: any,
      { id, input }: { id: string; input: any },
    ) => {
      try {
        logger.info("GraphQL: Updating pipeline stage", { stageId: id });

        const stage = await PipelineStageService.updateStage(id, input);

        if (!stage) {
          return {
            success: false,
            message: "Pipeline stage not found",
            data: null,
          };
        }

        return {
          success: true,
          message: "Pipeline stage updated successfully",
          data: stage,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to update pipeline stage", {
          error: (error as Error).message,
          stageId: id,
        });

        return {
          success: false,
          message: "Failed to update pipeline stage",
          data: null,
        };
      }
    },

    deletePipelineStage: async (_: any, { id }: { id: string }) => {
      try {
        logger.info("GraphQL: Deleting pipeline stage", { stageId: id });

        const success = await PipelineStageService.deleteStage(id);

        if (!success) {
          return {
            success: false,
            message: "Pipeline stage not found",
          };
        }

        return {
          success: true,
          message: "Pipeline stage deleted successfully",
        };
      } catch (error) {
        logger.error("GraphQL: Failed to delete pipeline stage", {
          error: (error as Error).message,
          stageId: id,
        });

        return {
          success: false,
          message: "Failed to delete pipeline stage",
        };
      }
    },

    addCandidateToPipeline: async (_: any, { input }: { input: any }) => {
      try {
        logger.info("GraphQL: Adding candidate to pipeline", {
          pipelineId: input.pipelineId,
          candidateId: input.candidateId,
        });

        const pipelineCandidate =
          await PipelineCandidateService.addCandidateToPipeline(input);

        return {
          success: true,
          message: "Candidate added to pipeline successfully",
          data: pipelineCandidate,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to add candidate to pipeline", {
          error: (error as Error).message,
          pipelineId: input.pipelineId,
          candidateId: input.candidateId,
        });

        return {
          success: false,
          message: "Failed to add candidate to pipeline",
          data: null,
        };
      }
    },

    moveCandidateToStage: async (
      _: any,
      {
        pipelineId,
        candidateId,
        stageId,
      }: { pipelineId: string; candidateId: string; stageId: string },
    ) => {
      try {
        logger.info("GraphQL: Moving candidate to stage", {
          pipelineId,
          candidateId,
          stageId,
        });

        // First, find the pipeline candidate record
        const pipelineCandidates =
          await PipelineCandidateService.getPipelineCandidatesByPipelineId(
            pipelineId,
          );
        const pipelineCandidate = pipelineCandidates.find(
          (pc) => pc.candidateId === candidateId,
        );

        if (!pipelineCandidate) {
          return {
            success: false,
            message: "Candidate not found in pipeline",
            data: null,
          };
        }

        const updatedCandidate =
          await PipelineCandidateService.moveCandidateToStage(
            pipelineCandidate.id,
            stageId,
          );

        if (!updatedCandidate) {
          return {
            success: false,
            message: "Failed to move candidate",
            data: null,
          };
        }

        return {
          success: true,
          message: "Candidate moved to stage successfully",
          data: updatedCandidate,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to move candidate to stage", {
          error: (error as Error).message,
          pipelineId,
          candidateId,
          stageId,
        });

        return {
          success: false,
          message: "Failed to move candidate to stage",
          data: null,
        };
      }
    },

    removeCandidateFromPipeline: async (
      _: any,
      { pipelineId, candidateId }: { pipelineId: string; candidateId: string },
    ) => {
      try {
        logger.info("GraphQL: Removing candidate from pipeline", {
          pipelineId,
          candidateId,
        });

        // First, find the pipeline candidate record
        const pipelineCandidates =
          await PipelineCandidateService.getPipelineCandidatesByPipelineId(
            pipelineId,
          );
        const pipelineCandidate = pipelineCandidates.find(
          (pc) => pc.candidateId === candidateId,
        );

        if (!pipelineCandidate) {
          return {
            success: false,
            message: "Candidate not found in pipeline",
          };
        }

        const success =
          await PipelineCandidateService.removeCandidateFromPipeline(
            pipelineCandidate.id,
          );

        if (!success) {
          return {
            success: false,
            message: "Failed to remove candidate from pipeline",
          };
        }

        return {
          success: true,
          message: "Candidate removed from pipeline successfully",
        };
      } catch (error) {
        logger.error("GraphQL: Failed to remove candidate from pipeline", {
          error: (error as Error).message,
          pipelineId,
          candidateId,
        });

        return {
          success: false,
          message: "Failed to remove candidate from pipeline",
        };
      }
    },
  },
};
