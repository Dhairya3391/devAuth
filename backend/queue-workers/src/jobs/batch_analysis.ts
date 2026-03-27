import { Job } from "bullmq";
import { Logger } from "@devauth/shared-utils";
import { QueueService } from "@devauth/shared-utils";
import { AnalysisResultService } from "@devauth/api-gateway/services/analysis_result_service";
import { TechnicalDebtAnalyzer } from "../analyzers/technical_debt_analyzer";
import { SecurityAnalyzer } from "../analyzers/security_analyzer";
import { AIPatternDetector } from "../analyzers/ai_pattern_detector";
import { AuthorshipVerifier } from "../analyzers/authorship_verifier";
import { SkillTracker } from "../analyzers/skill_tracker";
import { CollaborationAnalyzer } from "../analyzers/collaboration_analyzer";
import { GitHubService } from "../services/github_service";

const logger = Logger.getInstance({ service: "batch-analysis-jobs" });

// Initialize services
const githubService = new GitHubService();

/**
 * Process batch candidate analysis job
 * @param job - BullMQ job containing batch analysis data
 */
export const processBatchAnalysisJob = async (job: Job) => {
  try {
    const { batchId, candidates, organizationId, githubAccessToken } = job.data;

    logger.info("Processing batch candidate analysis job", {
      jobId: job.id,
      batchId,
      candidateCount: candidates.length,
      organizationId,
    });

    // Validate required parameters
    if (!batchId || !candidates || !organizationId) {
      throw new Error(
        "Missing required parameters: batchId, candidates, or organizationId",
      );
    }

    if (!githubAccessToken) {
      throw new Error("Missing required parameter: githubAccessToken");
    }

    // Process each candidate in the batch
    const results = [];
    for (const candidate of candidates) {
      try {
        logger.info("Processing candidate in batch", {
          jobId: job.id,
          batchId,
          candidateId: candidate.id,
          githubUsername: candidate.githubUsername,
        });

        // Create analysis result record
        const analysisResult = await AnalysisResultService.createAnalysisResult(
          {
            candidateId: candidate.id,
            status: "processing",
          },
        );

        // Fetch candidate's GitHub repositories
        const githubRepos = await githubService.getRepositoryContents(
          githubAccessToken,
          candidate.githubUsername,
          "", // Empty path to get root contents
        );

        // Filter for repositories (not files in root)
        const repositories = githubRepos.filter((repo) => repo.type === "dir");

        // Analyze each repository
        const allFiles: any[] = [];
        const allCommits: any[] = [];

        for (const repo of repositories) {
          try {
            // Get all files in the repository
            const repoFiles = await githubService.getAllRepositoryFiles(
              githubAccessToken,
              candidate.githubUsername,
              repo.name,
            );

            // Get commits for the repository
            const repoCommits = await githubService.getRepositoryCommits(
              githubAccessToken,
              candidate.githubUsername,
              repo.name,
            );

            // Process files and add to allFiles array
            for (const file of repoFiles) {
              if (file.type === "file" && file.size < 1000000) {
                // Limit to 1MB files
                try {
                  const content = await githubService.getFileContent(
                    githubAccessToken,
                    candidate.githubUsername,
                    repo.name,
                    file.path,
                  );

                  allFiles.push({
                    path: file.path,
                    content: content,
                    language: getFileLanguage(file.name),
                    size: file.size,
                  });
                } catch (fileError) {
                  logger.warn("Failed to fetch file content", {
                    file: file.path,
                    error: fileError.message,
                  });
                }
              }
            }

            allCommits.push(...repoCommits);
          } catch (repoError) {
            logger.error("Failed to analyze repository", {
              repository: repo.name,
              error: repoError.message,
            });
          }
        }

        // Run various analyses
        const technicalDebtResult =
          await TechnicalDebtAnalyzer.analyzeTechnicalDebt(allFiles);
        const securityResult =
          await SecurityAnalyzer.analyzeSecurityVulnerabilities(allFiles);
        const aiPatternResult =
          await AIPatternDetector.detectAIPatterns(allFiles);
        const authorshipResult = await AuthorshipVerifier.verifyAuthorship(
          allCommits,
          [],
        );
        const skillTrackerRepositories = repositories.map((repo) => ({
          id: repo.sha || `${candidate.id}-${repo.name}`,
          name: repo.name,
          fullName: `${candidate.githubUsername}/${repo.name}`,
          language: repo.language || "Unknown",
        }));

        const skillResult = await SkillTracker.analyzeSkillProgression(
          allCommits,
          allFiles,
          skillTrackerRepositories,
        );
        const collaborationResult =
          await CollaborationAnalyzer.analyzeCollaboration(allCommits, [], []);

        // Calculate overall authenticity score
        const authenticityScore = calculateAuthenticityScore(
          technicalDebtResult.technicalDebtScore,
          securityResult.securityVulnerabilityScore,
          aiPatternResult.authenticityScore,
          authorshipResult.authenticityScore,
          collaborationResult.collaborationScore,
        );

        // Update analysis result with aggregated findings
        await AnalysisResultService.updateAnalysisResult(analysisResult.id, {
          status: "completed",
          authenticityScore,
          technicalDebtScore: technicalDebtResult.technicalDebtScore,
          securityVulnerabilityScore: securityResult.securityVulnerabilityScore,
          aiPatternsDetected: aiPatternResult.aiPatternsDetected,
          skillProgression: skillResult.skillProgression,
          collaborationScore: collaborationResult.collaborationScore,
          analysisSummary: `Batch analysis completed for ${candidate.githubUsername}. Analyzed ${repositories.length} repositories with ${allFiles.length} files and ${allCommits.length} commits.`,
          confidenceScore: Math.min(
            1,
            (allFiles.length + allCommits.length) / 1000,
          ),
          authorshipEvidence: authorshipResult.authorshipEvidence,
          teamDynamics: collaborationResult.teamDynamics,
          currentSkills: skillResult.currentSkills,
          predictedMastery: skillResult.predictedMastery,
        });

        results.push({
          candidateId: candidate.id,
          analysisResultId: analysisResult.id,
          success: true,
        });

        logger.info("Candidate analysis completed successfully", {
          jobId: job.id,
          batchId,
          candidateId: candidate.id,
          analysisResultId: analysisResult.id,
          repositoryCount: repositories.length,
          fileCount: allFiles.length,
          commitCount: allCommits.length,
        });
      } catch (candidateError) {
        logger.error("Failed to process candidate in batch", {
          jobId: job.id,
          batchId,
          candidateId: candidate.id,
          error: candidateError.message,
          stack: candidateError.stack,
        });

        results.push({
          candidateId: candidate.id,
          success: false,
          error: candidateError.message,
        });
      }
    }

    logger.info("Batch candidate analysis job completed", {
      jobId: job.id,
      batchId,
      organizationId,
      successfulAnalyses: results.filter((r) => r.success).length,
      failedAnalyses: results.filter((r) => !r.success).length,
    });

    return {
      success: true,
      batchId,
      organizationId,
      results,
    };
  } catch (error) {
    logger.error("Batch candidate analysis job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    throw error;
  }
};

/**
 * Get file language based on file extension
 * @param filename - Name of the file
 * @returns Language name
 */
const getFileLanguage = (filename: string): string => {
  const extensionMap: Record<string, string> = {
    ".js": "JavaScript",
    ".ts": "TypeScript",
    ".jsx": "JavaScript",
    ".tsx": "TypeScript",
    ".py": "Python",
    ".java": "Java",
    ".cpp": "C++",
    ".c": "C",
    ".cs": "C#",
    ".go": "Go",
    ".rb": "Ruby",
    ".php": "PHP",
    ".swift": "Swift",
    ".kt": "Kotlin",
    ".rs": "Rust",
    ".html": "HTML",
    ".css": "CSS",
    ".scss": "SCSS",
    ".sql": "SQL",
    ".json": "JSON",
    ".xml": "XML",
    ".md": "Markdown",
    ".yaml": "YAML",
    ".yml": "YAML",
  };

  const extension = "." + filename.split(".").pop()?.toLowerCase();
  return extensionMap[extension] || "Unknown";
};

/**
 * Calculate overall authenticity score based on multiple factors
 * @param technicalDebtScore - Technical debt score (0-100)
 * @param securityScore - Security vulnerability score (0-100)
 * @param aiAuthenticityScore - AI pattern detection score (0-100)
 * @param authorshipScore - Authorship verification score (0-100)
 * @param collaborationScore - Collaboration score (0-100)
 * @returns Overall authenticity score (0-100)
 */
const calculateAuthenticityScore = (
  technicalDebtScore: number,
  securityScore: number,
  aiAuthenticityScore: number,
  authorshipScore: number,
  collaborationScore: number,
): number => {
  // Weighted average: 30% technical debt, 20% security, 20% AI patterns, 15% authorship, 15% collaboration
  const weightedScore =
    technicalDebtScore * 0.3 +
    securityScore * 0.2 +
    aiAuthenticityScore * 0.2 +
    authorshipScore * 0.15 +
    collaborationScore * 0.15;

  // Convert to authenticity score (higher is better)
  return Math.round(100 - weightedScore);
};

/**
 * Create batch analysis job
 * @param queueService - Queue service instance
 * @param batchData - Batch analysis data including candidates and GitHub access token
 * @param priority - Job priority (1-3, where 1 is highest)
 */
export const createBatchAnalysisJob = async (
  queueService: QueueService,
  batchData: {
    batchId: string;
    candidates: Array<{ id: string; githubUsername: string }>;
    organizationId: string;
    githubAccessToken: string;
  },
  priority: number = 2,
): Promise<string> => {
  try {
    logger.info("Creating batch analysis job", {
      batchId: batchData.batchId,
      candidateCount: batchData.candidates?.length,
      organizationId: batchData.organizationId,
      priority,
    });

    const job = await queueService.addJob(
      "analysis",
      "batch-candidate-analysis",
      batchData,
      { priority },
    );

    logger.info("Batch analysis job created successfully", {
      batchId: batchData.batchId,
      jobId: job.id,
    });

    return job.id as string;
  } catch (error) {
    logger.error("Failed to create batch analysis job", {
      error: error.message,
      stack: error.stack,
      batchId: batchData.batchId,
    });

    throw error;
  }
};

export default {
  processBatchAnalysisJob,
  createBatchAnalysisJob,
};
