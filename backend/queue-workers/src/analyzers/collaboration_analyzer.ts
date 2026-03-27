import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "collaboration-analyzer" });

interface Commit {
  hash: string;
  author: string;
  email: string;
  date: string;
  message: string;
  filesChanged: number;
  linesAdded: number;
  linesRemoved: number;
}

interface PullRequest {
  id: string;
  title: string;
  author: string;
  reviewers: string[];
  createdAt: string;
  status: "open" | "merged" | "closed";
}

interface CodeReview {
  id: string;
  pullRequestId: string;
  reviewer: string;
  comments: string[];
  approved: boolean;
  createdAt: string;
}

interface CollaborationMetrics {
  codeReviewFrequency: number;
  pullRequestResponseTime: number;
  collaborationRatio: number;
  communicationScore: number;
}

interface CollaborationPatterns {
  teamSize: number;
  activeReviewers: string[];
  collaborationHotspots: string[];
  communicationChannels: number;
}

interface TeamDynamics {
  teamCohesion: number;
  knowledgeSharing: number;
  conflictResolution: number;
  leadershipDistribution: Record<string, number>;
}

interface CollaborationResult {
  collaborationScore: number;
  analysisSummary: string;
  collaborationMetrics: CollaborationMetrics;
  collaborationPatterns: CollaborationPatterns;
  teamDynamics: TeamDynamics;
}

export class CollaborationAnalyzer {
  /**
   * Analyze collaboration patterns based on commits, pull requests, and code reviews
   * @param commits - Array of commit objects
   * @param pullRequests - Array of pull request objects
   * @param codeReviews - Array of code review objects
   * @returns Analysis result with collaboration metrics
   */
  static async analyzeCollaboration(
    commits: Commit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): Promise<CollaborationResult> {
    try {
      logger.info("Analyzing collaboration patterns", {
        commitCount: commits.length,
        pullRequestCount: pullRequests.length,
        codeReviewCount: codeReviews.length,
      });

      // Calculate collaboration metrics
      const collaborationMetrics = this.calculateCollaborationMetrics(
        commits,
        pullRequests,
        codeReviews,
      );

      // Identify collaboration patterns
      const collaborationPatterns = this.identifyCollaborationPatterns(
        commits,
        pullRequests,
        codeReviews,
      );

      // Analyze team dynamics
      const teamDynamics = this.analyzeTeamDynamics(pullRequests, codeReviews);

      // Calculate overall collaboration score (0-100)
      const collaborationScore = this.calculateCollaborationScore(
        collaborationMetrics,
        collaborationPatterns,
        teamDynamics,
      );

      const analysisSummary = `Collaboration analysis completed. Team size: ${collaborationPatterns.teamSize}, Active reviewers: ${collaborationPatterns.activeReviewers.length}.`;

      const result: CollaborationResult = {
        collaborationScore,
        analysisSummary,
        collaborationMetrics,
        collaborationPatterns,
        teamDynamics,
      };

      logger.info("Collaboration analysis completed", {
        collaborationScore,
        teamSize: collaborationPatterns.teamSize,
      });

      return result;
    } catch (error) {
      logger.error("Failed to analyze collaboration", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }

  /**
   * Calculate collaboration metrics
   * @param commits - Array of commit objects
   * @param pullRequests - Array of pull request objects
   * @param codeReviews - Array of code review objects
   * @returns Collaboration metrics
   */
  private static calculateCollaborationMetrics(
    commits: Commit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): CollaborationMetrics {
    // Code review frequency (reviews per pull request)
    const codeReviewFrequency =
      pullRequests.length > 0 ? codeReviews.length / pullRequests.length : 0;

    // Pull request response time (average hours)
    let totalResponseTime = 0;
    let validPRCount = 0;

    pullRequests.forEach((pr) => {
      const prDate = new Date(pr.createdAt);
      const reviews = codeReviews.filter((cr) => cr.pullRequestId === pr.id);

      if (reviews.length > 0) {
        const firstReviewDate = new Date(reviews[0].createdAt);
        const responseTimeHours =
          (firstReviewDate.getTime() - prDate.getTime()) / (1000 * 60 * 60);
        totalResponseTime += Math.max(0, responseTimeHours);
        validPRCount++;
      }
    });

    const pullRequestResponseTime =
      validPRCount > 0 ? totalResponseTime / validPRCount : 0;

    // Collaboration ratio (commits by different authors)
    const uniqueAuthors = [...new Set(commits.map((c) => c.author))];
    const collaborationRatio =
      commits.length > 0 ? uniqueAuthors.length / commits.length : 0;

    // Communication score (based on review comments and PR discussions)
    const totalComments = codeReviews.reduce(
      (sum, review) => sum + review.comments.length,
      0,
    );
    const communicationScore = Math.min(100, totalComments * 2);

    return {
      codeReviewFrequency,
      pullRequestResponseTime,
      collaborationRatio,
      communicationScore,
    };
  }

  /**
   * Identify collaboration patterns
   * @param commits - Array of commit objects
   * @param pullRequests - Array of pull request objects
   * @param codeReviews - Array of code review objects
   * @returns Collaboration patterns
   */
  private static identifyCollaborationPatterns(
    commits: Commit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): CollaborationPatterns {
    // Team size (unique contributors)
    const allContributors = new Set<string>();
    commits.forEach((c) => allContributors.add(c.author));
    pullRequests.forEach((pr) => allContributors.add(pr.author));
    codeReviews.forEach((cr) => allContributors.add(cr.reviewer));

    // Active reviewers (those who have done reviews)
    const activeReviewers = [...new Set(codeReviews.map((cr) => cr.reviewer))];

    // Collaboration hotspots (files frequently changed together)
    const fileChanges: Record<string, number> = {};
    commits.forEach((commit) => {
      // In a real implementation, we'd track actual file changes
      // For now, we'll use a placeholder
      fileChanges["src/index.js"] = (fileChanges["src/index.js"] || 0) + 1;
    });

    const collaborationHotspots = Object.entries(fileChanges)
      .filter(([, count]) => count > 1)
      .map(([file]) => file);

    // Communication channels (unique author-reviewer pairs)
    const communicationChannels = new Set<string>();
    codeReviews.forEach((review) => {
      pullRequests
        .filter((pr) => pr.id === review.pullRequestId)
        .forEach((pr) => {
          communicationChannels.add(`${pr.author}-${review.reviewer}`);
        });
    });

    return {
      teamSize: allContributors.size,
      activeReviewers,
      collaborationHotspots,
      communicationChannels: communicationChannels.size,
    };
  }

  /**
   * Analyze team dynamics
   * @param pullRequests - Array of pull request objects
   * @param codeReviews - Array of code review objects
   * @returns Team dynamics metrics
   */
  private static analyzeTeamDynamics(
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): TeamDynamics {
    // Team cohesion (based on review participation)
    const reviewerCounts: Record<string, number> = {};
    codeReviews.forEach((review) => {
      reviewerCounts[review.reviewer] =
        (reviewerCounts[review.reviewer] || 0) + 1;
    });

    const totalReviews = codeReviews.length;
    const teamCohesion =
      totalReviews > 0
        ? Object.keys(reviewerCounts).length / Math.sqrt(totalReviews)
        : 0;

    // Knowledge sharing (based on review distribution)
    const maxReviews = Math.max(...Object.values(reviewerCounts), 1);
    const knowledgeSharing =
      maxReviews > 0
        ? 1 -
          Object.values(reviewerCounts).filter(
            (count) => count > maxReviews * 0.5,
          ).length /
            Math.max(1, Object.keys(reviewerCounts).length)
        : 0;

    // Conflict resolution (based on review approvals vs comments)
    const approvedReviews = codeReviews.filter((r) => r.approved).length;
    const conflictResolution =
      codeReviews.length > 0 ? approvedReviews / codeReviews.length : 0;

    // Leadership distribution (PR authors who create many PRs)
    const authorCounts: Record<string, number> = {};
    pullRequests.forEach((pr) => {
      authorCounts[pr.author] = (authorCounts[pr.author] || 0) + 1;
    });

    return {
      teamCohesion: Math.min(1, teamCohesion),
      knowledgeSharing: Math.min(1, knowledgeSharing),
      conflictResolution: Math.min(1, conflictResolution),
      leadershipDistribution: authorCounts,
    };
  }

  /**
   * Calculate overall collaboration score
   * @param metrics - Collaboration metrics
   * @param patterns - Collaboration patterns
   * @param dynamics - Team dynamics
   * @returns Collaboration score (0-100)
   */
  private static calculateCollaborationScore(
    metrics: CollaborationMetrics,
    patterns: CollaborationPatterns,
    dynamics: TeamDynamics,
  ): number {
    // Normalize metrics to 0-1 scale
    const normalizedMetrics = {
      codeReviewFrequency: Math.min(1, metrics.codeReviewFrequency / 5), // 5 reviews per PR is excellent
      pullRequestResponseTime: Math.max(
        0,
        1 - metrics.pullRequestResponseTime / 48,
      ), // 48 hours is slow
      collaborationRatio: metrics.collaborationRatio,
      communicationScore: metrics.communicationScore / 100,
    };

    // Weighted score calculation
    const weightedScore =
      normalizedMetrics.codeReviewFrequency * 0.25 +
      normalizedMetrics.pullRequestResponseTime * 0.2 +
      normalizedMetrics.collaborationRatio * 0.2 +
      normalizedMetrics.communicationScore * 0.15 +
      dynamics.teamCohesion * 0.1 +
      dynamics.knowledgeSharing * 0.1;

    return Math.min(100, weightedScore * 100);
  }
}
