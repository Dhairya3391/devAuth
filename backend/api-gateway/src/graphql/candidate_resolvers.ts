import { CandidateService } from "../services/candidate_service";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "graphql-resolvers" });

export const candidateResolvers = {
  Query: {
    getCandidate: async (_: any, { id }: { id: string }) => {
      try {
        logger.info("GraphQL: Fetching candidate by ID", { candidateId: id });

        const candidate = await CandidateService.getCandidateById(id);

        if (!candidate) {
          return {
            success: false,
            message: "Candidate not found",
            data: null,
          };
        }

        return {
          success: true,
          message: "Candidate fetched successfully",
          data: candidate,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch candidate", {
          error: (error as Error).message,
          candidateId: id,
        });

        return {
          success: false,
          message: "Failed to fetch candidate",
          data: null,
        };
      }
    },

    getCandidates: async (
      _: any,
      { organizationId }: { organizationId: string },
    ) => {
      try {
        logger.info("GraphQL: Fetching candidates by organization ID", {
          organizationId,
        });

        const candidates =
          await CandidateService.getCandidatesByOrganizationId(organizationId);

        return {
          success: true,
          message: "Candidates fetched successfully",
          data: candidates,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch candidates", {
          error: (error as Error).message,
          organizationId,
        });

        return {
          success: false,
          message: "Failed to fetch candidates",
          data: [],
        };
      }
    },

    getCandidatesByGithubUsername: async (
      _: any,
      { username }: { username: string },
    ) => {
      try {
        logger.info("GraphQL: Fetching candidates by GitHub username", {
          username,
        });

        const candidates =
          await CandidateService.getCandidatesByGithubUsername(username);

        return {
          success: true,
          message: "Candidates fetched successfully",
          data: candidates,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch candidates by GitHub username", {
          error: (error as Error).message,
          username,
        });

        return {
          success: false,
          message: "Failed to fetch candidates",
          data: [],
        };
      }
    },

    getCandidatesByStatus: async (
      _: any,
      { organizationId, status }: { organizationId: string; status: string },
    ) => {
      try {
        logger.info("GraphQL: Fetching candidates by status", {
          organizationId,
          status,
        });

        const candidates = await CandidateService.getCandidatesByStatus(
          organizationId,
          status,
        );

        return {
          success: true,
          message: "Candidates fetched successfully",
          data: candidates,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to fetch candidates by status", {
          error: (error as Error).message,
          organizationId,
          status,
        });

        return {
          success: false,
          message: "Failed to fetch candidates",
          data: [],
        };
      }
    },
  },

  Mutation: {
    createCandidate: async (_: any, { input }: { input: any }) => {
      try {
        logger.info("GraphQL: Creating new candidate", {
          organizationId: input.organizationId,
        });

        const candidate = await CandidateService.createCandidate(input);

        return {
          success: true,
          message: "Candidate created successfully",
          data: candidate,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to create candidate", {
          error: (error as Error).message,
          organizationId: input.organizationId,
        });

        return {
          success: false,
          message: "Failed to create candidate",
          data: null,
        };
      }
    },

    updateCandidate: async (
      _: any,
      { id, input }: { id: string; input: any },
    ) => {
      try {
        logger.info("GraphQL: Updating candidate", { candidateId: id });

        const candidate = await CandidateService.updateCandidate(id, input);

        if (!candidate) {
          return {
            success: false,
            message: "Candidate not found",
            data: null,
          };
        }

        return {
          success: true,
          message: "Candidate updated successfully",
          data: candidate,
        };
      } catch (error) {
        logger.error("GraphQL: Failed to update candidate", {
          error: (error as Error).message,
          candidateId: id,
        });

        return {
          success: false,
          message: "Failed to update candidate",
          data: null,
        };
      }
    },

    deleteCandidate: async (_: any, { id }: { id: string }) => {
      try {
        logger.info("GraphQL: Deleting candidate", { candidateId: id });

        const success = await CandidateService.deleteCandidate(id);

        if (!success) {
          return {
            success: false,
            message: "Candidate not found",
          };
        }

        return {
          success: true,
          message: "Candidate deleted successfully",
        };
      } catch (error) {
        logger.error("GraphQL: Failed to delete candidate", {
          error: (error as Error).message,
          candidateId: id,
        });

        return {
          success: false,
          message: "Failed to delete candidate",
        };
      }
    },
  },
};
