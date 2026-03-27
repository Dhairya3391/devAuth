import { Candidate, CandidateAttributes } from "../models/candidate";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "candidate-service" });

export class CandidateService {
  /**
   * Create a new candidate
   * @param candidateData - Candidate data to create
   * @returns The created candidate
   */
  static async createCandidate(
    candidateData: CandidateAttributes,
  ): Promise<Candidate> {
    try {
      logger.info("Creating new candidate", {
        organizationId: candidateData.organizationId,
      });

      const candidate = await Candidate.create(candidateData);

      logger.info("Candidate created successfully", {
        candidateId: candidate.id,
        organizationId: candidate.organizationId,
      });

      return candidate;
    } catch (error) {
      logger.error("Failed to create candidate", {
        error: (error as Error).message,
        organizationId: candidateData.organizationId,
      });
      throw error;
    }
  }

  /**
   * Get a candidate by ID
   * @param id - Candidate ID
   * @returns The candidate or null if not found
   */
  static async getCandidateById(id: string): Promise<Candidate | null> {
    try {
      logger.info("Fetching candidate by ID", { candidateId: id });

      const candidate = await Candidate.findByPk(id);

      if (candidate) {
        logger.info("Candidate found", { candidateId: candidate.id });
      } else {
        logger.info("Candidate not found", { candidateId: id });
      }

      return candidate;
    } catch (error) {
      logger.error("Failed to fetch candidate by ID", {
        error: (error as Error).message,
        candidateId: id,
      });
      throw error;
    }
  }

  /**
   * Get candidates by organization ID
   * @param organizationId - Organization ID
   * @returns Array of candidates
   */
  static async getCandidatesByOrganizationId(
    organizationId: string,
  ): Promise<Candidate[]> {
    try {
      logger.info("Fetching candidates by organization ID", { organizationId });

      const candidates = await Candidate.findAll({
        where: { organizationId },
      });

      logger.info("Candidates fetched successfully", {
        organizationId,
        count: candidates.length,
      });

      return candidates;
    } catch (error) {
      logger.error("Failed to fetch candidates by organization ID", {
        error: (error as Error).message,
        organizationId,
      });
      throw error;
    }
  }

  /**
   * Update a candidate
   * @param id - Candidate ID
   * @param updateData - Data to update
   * @returns The updated candidate
   */
  static async updateCandidate(
    id: string,
    updateData: Partial<CandidateAttributes>,
  ): Promise<Candidate | null> {
    try {
      logger.info("Updating candidate", { candidateId: id });

      const [updatedRowsCount] = await Candidate.update(updateData, {
        where: { id },
        returning: true,
      });

      if (updatedRowsCount === 0) {
        logger.info("Candidate not found for update", { candidateId: id });
        return null;
      }

      const updatedCandidate = await Candidate.findByPk(id);

      logger.info("Candidate updated successfully", { candidateId: id });

      return updatedCandidate;
    } catch (error) {
      logger.error("Failed to update candidate", {
        error: (error as Error).message,
        candidateId: id,
      });
      throw error;
    }
  }

  /**
   * Delete a candidate
   * @param id - Candidate ID
   * @returns Boolean indicating success
   */
  static async deleteCandidate(id: string): Promise<boolean> {
    try {
      logger.info("Deleting candidate", { candidateId: id });

      const deletedRowsCount = await Candidate.destroy({
        where: { id },
      });

      const success = deletedRowsCount > 0;

      if (success) {
        logger.info("Candidate deleted successfully", { candidateId: id });
      } else {
        logger.info("Candidate not found for deletion", { candidateId: id });
      }

      return success;
    } catch (error) {
      logger.error("Failed to delete candidate", {
        error: (error as Error).message,
        candidateId: id,
      });
      throw error;
    }
  }

  /**
   * Get candidates by GitHub username
   * @param githubUsername - GitHub username
   * @returns Array of candidates
   */
  static async getCandidatesByGithubUsername(
    githubUsername: string,
  ): Promise<Candidate[]> {
    try {
      logger.info("Fetching candidates by GitHub username", { githubUsername });

      const candidates = await Candidate.findAll({
        where: { githubUsername },
      });

      logger.info("Candidates fetched by GitHub username", {
        githubUsername,
        count: candidates.length,
      });

      return candidates;
    } catch (error) {
      logger.error("Failed to fetch candidates by GitHub username", {
        error: (error as Error).message,
        githubUsername,
      });
      throw error;
    }
  }

  /**
   * Get candidates by status
   * @param organizationId - Organization ID
   * @param status - Candidate status
   * @returns Array of candidates
   */
  static async getCandidatesByStatus(
    organizationId: string,
    status: string,
  ): Promise<Candidate[]> {
    try {
      logger.info("Fetching candidates by status", { organizationId, status });

      const candidates = await Candidate.findAll({
        where: { organizationId, status },
      });

      logger.info("Candidates fetched by status", {
        organizationId,
        status,
        count: candidates.length,
      });

      return candidates;
    } catch (error) {
      logger.error("Failed to fetch candidates by status", {
        error: (error as Error).message,
        organizationId,
        status,
      });
      throw error;
    }
  }
}

export default CandidateService;
