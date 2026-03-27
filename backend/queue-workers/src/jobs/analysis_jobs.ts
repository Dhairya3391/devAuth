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
import { ArchitectureAnalyzer } from "../analyzers/architecture_analyzer";
import batchAnalysisJobs from "./batch_analysis";

const logger = Logger.getInstance({ service: "analysis-jobs" });

/**
 * Process technical debt analysis job
 * @param job - BullMQ job containing technical debt analysis data
 */
export const processTechnicalDebtAnalysisJob = async (job: Job) => {
  try {
    const { analysisResultId, repositoryId, files } = job.data;

    logger.info("Processing technical debt analysis job", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
    });

    // Validate required parameters
    if (!analysisResultId || !repositoryId) {
      throw new Error(
        "Missing required parameters: analysisResultId or repositoryId",
      );
    }

    // Use provided files or default sample files
    const analysisFiles = files || [
      {
        path: "src/index.js",
        content: 'console.log("Hello World");',
        language: "javascript",
        size: 25,
      },
      {
        path: "src/utils.js",
        content: "function add(a, b) { return a + b; }",
        language: "javascript",
        size: 35,
      },
    ];

    // Run technical debt analysis
    const analysisResult =
      await TechnicalDebtAnalyzer.analyzeTechnicalDebt(analysisFiles);

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.technicalDebtScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          debtItems: analysisResult.debtItems,
          complexityMetrics: analysisResult.complexityMetrics,
          maintainabilityIndex: analysisResult.maintainabilityIndex,
        },
      },
    });

    logger.info("Technical debt analysis job completed successfully", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
      score: analysisResult.technicalDebtScore,
    });

    return {
      success: true,
      analysisResultId,
      repositoryId,
      score: analysisResult.technicalDebtScore,
    };
  } catch (error) {
    logger.error("Technical debt analysis job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Process security vulnerability analysis job
 * @param job - BullMQ job containing security analysis data
 */
export const processSecurityAnalysisJob = async (job: Job) => {
  try {
    const { analysisResultId, repositoryId, files } = job.data;

    logger.info("Processing security vulnerability analysis job", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
    });

    // Validate required parameters
    if (!analysisResultId || !repositoryId) {
      throw new Error(
        "Missing required parameters: analysisResultId or repositoryId",
      );
    }

    // Use provided files or default sample files
    const analysisFiles = files || [
      {
        path: "src/index.js",
        content: 'console.log("Hello World");',
        language: "javascript",
        size: 25,
      },
      {
        path: "src/utils.js",
        content: "function add(a, b) { return a + b; }",
        language: "javascript",
        size: 35,
      },
    ];

    // Run security analysis
    const analysisResult =
      await SecurityAnalyzer.analyzeSecurityVulnerabilities(analysisFiles);

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.securityVulnerabilityScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          vulnerabilities: analysisResult.vulnerabilities,
          securityMetrics: analysisResult.securityMetrics,
        },
      },
    });

    logger.info("Security vulnerability analysis job completed successfully", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
      score: analysisResult.securityVulnerabilityScore,
    });

    return {
      success: true,
      analysisResultId,
      repositoryId,
      score: analysisResult.securityVulnerabilityScore,
    };
  } catch (error) {
    logger.error("Security vulnerability analysis job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Process AI pattern detection job
 * @param job - BullMQ job containing AI pattern detection data
 */
export const processAIPatternDetectionJob = async (job: Job) => {
  try {
    const { analysisResultId, repositoryId, files } = job.data;

    logger.info("Processing AI pattern detection job", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
    });

    // Validate required parameters
    if (!analysisResultId || !repositoryId) {
      throw new Error(
        "Missing required parameters: analysisResultId or repositoryId",
      );
    }

    // Use provided files or default sample files
    const analysisFiles = files || [
      {
        path: "src/index.js",
        content: 'console.log("Hello World");',
        language: "javascript",
        size: 25,
      },
      {
        path: "src/utils.js",
        content: "function add(a, b) { return a + b; }",
        language: "javascript",
        size: 35,
      },
    ];

    // Run AI pattern detection
    const analysisResult =
      await AIPatternDetector.detectAIPatterns(analysisFiles);

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.authenticityScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          aiPatternsDetected: analysisResult.aiPatternsDetected,
          confidenceScore: analysisResult.confidenceScore,
        },
      },
    });

    logger.info("AI pattern detection job completed successfully", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
      score: analysisResult.authenticityScore,
    });

    return {
      success: true,
      analysisResultId,
      repositoryId,
      score: analysisResult.authenticityScore,
    };
  } catch (error) {
    logger.error("AI pattern detection job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Process authorship verification job
 * @param job - BullMQ job containing authorship verification data
 */
export const processAuthorshipVerificationJob = async (job: Job) => {
  try {
    const { analysisResultId, repositoryId, commits, files } = job.data;

    logger.info("Processing authorship verification job", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
    });

    // Validate required parameters
    if (!analysisResultId || !repositoryId) {
      throw new Error(
        "Missing required parameters: analysisResultId or repositoryId",
      );
    }

    // Use provided data or default sample data
    const analysisCommits = commits || [
      {
        hash: "abc123",
        author: "John Doe",
        email: "john@example.com",
        date: new Date().toISOString(),
        message: "Initial commit",
        filesChanged: 1,
        linesAdded: 10,
        linesRemoved: 0,
      },
    ];

    const analysisFiles = files || [
      {
        path: "src/index.js",
        content: 'console.log("Hello World");',
        language: "javascript",
        lastModified: new Date().toISOString(),
        authorHistory: [
          {
            author: "John Doe",
            timestamp: new Date().toISOString(),
            linesAdded: 10,
            linesRemoved: 0,
          },
        ],
      },
    ];

    // Run authorship verification
    const analysisResult = await AuthorshipVerifier.verifyAuthorship(
      analysisCommits,
      analysisFiles,
    );

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.authenticityScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          authorshipEvidence: analysisResult.authorshipEvidence,
          consistencyMetrics: analysisResult.consistencyMetrics,
          confidenceScore: analysisResult.confidenceScore,
        },
      },
    });

    logger.info("Authorship verification job completed successfully", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
      score: analysisResult.authenticityScore,
    });

    return {
      success: true,
      analysisResultId,
      repositoryId,
      score: analysisResult.authenticityScore,
    };
  } catch (error) {
    logger.error("Authorship verification job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Process skill tracking job
 * @param job - BullMQ job containing skill tracking data
 */
export const processSkillTrackingJob = async (job: Job) => {
  try {
    const { analysisResultId, candidateId, commits, files, repositories } =
      job.data;

    logger.info("Processing skill tracking job", {
      jobId: job.id,
      analysisResultId,
      candidateId,
    });

    // Validate required parameters
    if (!analysisResultId || !candidateId) {
      throw new Error(
        "Missing required parameters: analysisResultId or candidateId",
      );
    }

    // Use provided data or default sample data
    const analysisCommits = commits || [
      {
        hash: "abc123",
        author: "John Doe",
        email: "john@example.com",
        date: new Date().toISOString(),
        message: "Initial commit",
        filesChanged: 1,
        linesAdded: 10,
        linesRemoved: 0,
      },
    ];

    const analysisFiles = files || [
      {
        path: "src/index.js",
        content: 'console.log("Hello World");',
        language: "javascript",
        lastModified: new Date().toISOString(),
        authorHistory: [
          {
            author: "John Doe",
            timestamp: new Date().toISOString(),
            linesAdded: 10,
            linesRemoved: 0,
          },
        ],
      },
    ];

    const analysisRepositories = repositories || [
      {
        id: "repo-1",
        name: "sample-repo",
        fullName: "user/sample-repo",
        language: "javascript",
      },
    ];

    // Run skill tracking
    const analysisResult = await SkillTracker.analyzeSkillProgression(
      analysisCommits,
      analysisFiles,
      analysisRepositories,
    );

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.skillScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          skillProgression: analysisResult.skillProgression,
          currentSkills: analysisResult.currentSkills,
          predictedMastery: analysisResult.predictedMastery,
        },
      },
    });

    logger.info("Skill tracking job completed successfully", {
      jobId: job.id,
      analysisResultId,
      candidateId,
      score: analysisResult.skillScore,
    });

    return {
      success: true,
      analysisResultId,
      candidateId,
      score: analysisResult.skillScore,
    };
  } catch (error) {
    logger.error("Skill tracking job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Process collaboration analysis job
 * @param job - BullMQ job containing collaboration analysis data
 */
export const processCollaborationAnalysisJob = async (job: Job) => {
  try {
    const {
      analysisResultId,
      repositoryId,
      commits,
      pullRequests,
      codeReviews,
    } = job.data;

    logger.info("Processing collaboration analysis job", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
    });

    // Validate required parameters
    if (!analysisResultId || !repositoryId) {
      throw new Error(
        "Missing required parameters: analysisResultId or repositoryId",
      );
    }

    // Use provided data or default sample data
    const analysisCommits = commits || [
      {
        hash: "abc123",
        author: "John Doe",
        email: "john@example.com",
        date: new Date().toISOString(),
        message: "Initial commit",
        filesChanged: 1,
        linesAdded: 10,
        linesRemoved: 0,
      },
    ];

    const analysisPullRequests = pullRequests || [
      {
        id: "pr-1",
        title: "Initial commit",
        author: "John Doe",
        reviewers: [],
        createdAt: new Date().toISOString(),
        status: "merged",
      },
    ];

    const analysisCodeReviews = codeReviews || [
      {
        id: "cr-1",
        pullRequestId: "pr-1",
        reviewer: "Jane Smith",
        comments: [],
        approved: true,
        createdAt: new Date().toISOString(),
      },
    ];

    // Run collaboration analysis
    const analysisResult = await CollaborationAnalyzer.analyzeCollaboration(
      analysisCommits,
      analysisPullRequests,
      analysisCodeReviews,
    );

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.collaborationScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          collaborationMetrics: analysisResult.collaborationMetrics,
          collaborationPatterns: analysisResult.collaborationPatterns,
          teamDynamics: analysisResult.teamDynamics,
        },
      },
    });

    logger.info("Collaboration analysis job completed successfully", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
      score: analysisResult.collaborationScore,
    });

    return {
      success: true,
      analysisResultId,
      repositoryId,
      score: analysisResult.collaborationScore,
    };
  } catch (error) {
    logger.error("Collaboration analysis job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Process architecture analysis job
 * @param job - BullMQ job containing architecture analysis data
 */
export const processArchitectureAnalysisJob = async (job: Job) => {
  try {
    const { analysisResultId, repositoryId, files, dependencyGraph } = job.data;

    logger.info("Processing architecture analysis job", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
    });

    // Validate required parameters
    if (!analysisResultId || !repositoryId) {
      throw new Error(
        "Missing required parameters: analysisResultId or repositoryId",
      );
    }

    // Use provided data or default sample data
    const analysisFiles = files || [
      {
        path: "src/index.js",
        content: 'console.log("Hello World");',
        language: "javascript",
        size: 25,
      },
      {
        path: "src/utils.js",
        content: "function add(a, b) { return a + b; }",
        language: "javascript",
        size: 35,
      },
    ];

    const analysisDependencyGraph = dependencyGraph || {
      nodes: [
        { id: "node-1", type: "file", name: "index.js", file: "src/index.js" },
        { id: "node-2", type: "file", name: "utils.js", file: "src/utils.js" },
      ],
      edges: [
        { source: "node-1", target: "node-2", type: "imports", weight: 1 },
      ],
    };

    // Run architecture analysis
    const analysisResult = await ArchitectureAnalyzer.analyzeArchitecture(
      analysisFiles,
      analysisDependencyGraph,
    );

    // Update analysis result
    await AnalysisResultService.updateAnalysisResult(analysisResultId, {
      status: "completed",
      score: analysisResult.architectureScore,
      summary: analysisResult.analysisSummary,
      details: {
        data: {
          architecturePatterns: analysisResult.architecturePatterns,
          designPrinciples: analysisResult.designPrinciples,
          architecturalDebt: analysisResult.architecturalDebt,
        },
      },
    });

    logger.info("Architecture analysis job completed successfully", {
      jobId: job.id,
      analysisResultId,
      repositoryId,
      score: analysisResult.architectureScore,
    });

    return {
      success: true,
      analysisResultId,
      repositoryId,
      score: analysisResult.architectureScore,
    };
  } catch (error) {
    logger.error("Architecture analysis job failed", {
      jobId: job.id,
      error: error.message,
      stack: error.stack,
    });

    // Update analysis result with failed status
    if (job.data.analysisResultId) {
      await AnalysisResultService.updateAnalysisResult(
        job.data.analysisResultId,
        {
          status: "failed",
          summary: `Analysis failed: ${error.message}`,
        },
      );
    }

    throw error;
  }
};

/**
 * Create analysis job
 * @param queueService - Queue service instance
 * @param analysisType - Type of analysis to perform
 * @param data - Analysis data
 * @param priority - Job priority (1-3, where 1 is highest)
 */
export const createAnalysisJob = async (
  queueService: QueueService,
  analysisType: string,
  data: any,
  priority: number = 2,
): Promise<string> => {
  try {
    logger.info("Creating analysis job", {
      analysisType,
      priority,
    });

    // Map analysis type to appropriate job processor
    const jobTypeMap: { [key: string]: string } = {
      technical_debt: "technical-debt-analysis",
      security_vulnerabilities: "security-analysis",
      ai_patterns: "ai-pattern-detection",
      authorship_verification: "authorship-verification",
      skill_tracking: "skill-tracking",
      collaboration_metrics: "collaboration-analysis",
      architecture_analysis: "architecture-analysis",
      batch_analysis: "batch-candidate-analysis",
    };

    const jobType = jobTypeMap[analysisType];
    if (!jobType) {
      throw new Error(`Unsupported analysis type: ${analysisType}`);
    }

    const job = await queueService.addJob("analysis", jobType, data, {
      priority,
    });

    logger.info("Analysis job created successfully", {
      analysisType,
      jobId: job.id,
    });

    return job.id as string;
  } catch (error) {
    logger.error("Failed to create analysis job", {
      error: error.message,
      stack: error.stack,
      analysisType,
    });

    throw error;
  }
};

export default {
  processTechnicalDebtAnalysisJob,
  processSecurityAnalysisJob,
  processAIPatternDetectionJob,
  processAuthorshipVerificationJob,
  processSkillTrackingJob,
  processCollaborationAnalysisJob,
  processArchitectureAnalysisJob,
  createAnalysisJob,
  createBatchAnalysisJob: batchAnalysisJobs.createBatchAnalysisJob,
};
