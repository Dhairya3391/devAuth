import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "collaboration-analyzer" });

export interface CollaborationAnalysisResult {
  collaborationScore: number;
  collaborationMetrics: CollaborationMetrics;
  collaborationPatterns: CollaborationPattern[];
  teamDynamics: TeamDynamics;
  confidenceScore: number;
  analysisSummary: string;
}

export interface CollaborationMetrics {
  codeReviewParticipation: number;
  pullRequestInteractions: number;
  commentFrequency: number;
  responseTime: number;
  collaborationBalance: number;
  knowledgeSharing: number;
}

export interface CollaborationPattern {
  id: string;
  type: string;
  frequency: number;
  qualityScore: number;
  participants: string[];
  evidence: string[];
}

export interface TeamDynamics {
  communicationEfficiency: number;
  conflictResolution: number;
  knowledgeDistribution: number;
  teamCohesion: number;
  leadershipPatterns: LeadershipPattern[];
}

export interface LeadershipPattern {
  leader: string;
  influenceScore: number;
  mentoringActivities: number;
  decisionMakingInvolvement: number;
}

export interface GitCommit {
  hash: string;
  author: string;
  email: string;
  date: string;
  message: string;
  filesChanged: number;
  linesAdded: number;
  linesRemoved: number;
}

export interface PullRequest {
  id: string;
  title: string;
  author: string;
  reviewers: string[];
  createdAt: string;
  mergedAt?: string;
  comments: Comment[];
  status: "open" | "merged" | "closed";
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  parentId?: string;
}

export interface CodeReview {
  id: string;
  pullRequestId: string;
  reviewer: string;
  comments: Comment[];
  approved: boolean;
  createdAt: string;
}

export class CollaborationAnalyzer {
  constructor() {}

  /**
   * Analyze collaboration quality in a codebase
   * @param commits - Array of git commits
   * @param pullRequests - Array of pull requests
   * @param codeReviews - Array of code reviews
   * @returns Collaboration analysis results
   */
  public async analyzeCollaboration(
    commits: GitCommit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): Promise<CollaborationAnalysisResult> {
    try {
      logger.info("Analyzing collaboration quality", {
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

      // Detect collaboration patterns
      const collaborationPatterns = this.detectCollaborationPatterns(
        commits,
        pullRequests,
        codeReviews,
      );

      // Analyze team dynamics
      const teamDynamics = this.analyzeTeamDynamics(pullRequests, codeReviews);

      // Calculate collaboration score
      const collaborationScore = this.calculateCollaborationScore(
        collaborationMetrics,
        collaborationPatterns,
      );

      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(
        commits,
        pullRequests,
        codeReviews,
      );

      // Generate summary
      const analysisSummary = this.generateAnalysisSummary(
        collaborationScore,
        collaborationMetrics,
        teamDynamics,
      );

      logger.info("Collaboration analysis completed successfully", {
        collaborationScore,
        patternCount: collaborationPatterns.length,
      });

      return {
        collaborationScore,
        collaborationMetrics,
        collaborationPatterns,
        teamDynamics,
        confidenceScore,
        analysisSummary,
      };
    } catch (error) {
      logger.error("Failed to analyze collaboration", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Calculate collaboration metrics from various data sources
   * @param commits - Array of git commits
   * @param pullRequests - Array of pull requests
   * @param codeReviews - Array of code reviews
   * @returns Collaboration metrics
   */
  private calculateCollaborationMetrics(
    commits: GitCommit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): CollaborationMetrics {
    // Code review participation rate
    const uniqueReviewers = [
      ...new Set(codeReviews.map((review) => review.reviewer)),
    ];
    const uniqueAuthors = [...new Set(pullRequests.map((pr) => pr.author))];
    const allContributors = [
      ...new Set([...uniqueReviewers, ...uniqueAuthors]),
    ];
    const codeReviewParticipation =
      allContributors.length > 0
        ? (uniqueReviewers.length / allContributors.length) * 100
        : 0;

    // Pull request interaction rate
    const prsWithComments = pullRequests.filter(
      (pr) => pr.comments.length > 0,
    ).length;
    const pullRequestInteractions =
      pullRequests.length > 0
        ? (prsWithComments / pullRequests.length) * 100
        : 0;

    // Comment frequency
    const totalComments = pullRequests.reduce(
      (sum, pr) => sum + pr.comments.length,
      0,
    );
    const commentFrequency =
      commits.length > 0 ? totalComments / commits.length : 0;

    // Average response time (in hours)
    let totalResponseTime = 0;
    let responseCount = 0;
    pullRequests.forEach((pr) => {
      pr.comments.forEach((comment) => {
        const prCreated = new Date(pr.createdAt);
        const commentCreated = new Date(comment.createdAt);
        const responseTime =
          (commentCreated.getTime() - prCreated.getTime()) / (1000 * 60 * 60); // Convert to hours
        totalResponseTime += responseTime;
        responseCount++;
      });
    });
    const responseTime =
      responseCount > 0 ? totalResponseTime / responseCount : 0;

    // Collaboration balance (how evenly contributions are distributed)
    const authorCommitCounts: { [key: string]: number } = {};
    commits.forEach((commit) => {
      authorCommitCounts[commit.author] =
        (authorCommitCounts[commit.author] || 0) + 1;
    });
    const commitCounts = Object.values(authorCommitCounts);
    const avgCommits =
      commitCounts.reduce((a, b) => a + b, 0) / commitCounts.length || 1;
    const variance =
      commitCounts.reduce((a, b) => a + Math.pow(b - avgCommits, 2), 0) /
      commitCounts.length;
    const collaborationBalance =
      100 - Math.min(100, (variance / avgCommits) * 50);

    // Knowledge sharing (based on code review comments and documentation)
    const knowledgeSharingComments = codeReviews.reduce((sum, review) => {
      return (
        sum +
        review.comments.filter(
          (comment) =>
            comment.content.toLowerCase().includes("why") ||
            comment.content.toLowerCase().includes("how") ||
            comment.content.toLowerCase().includes("explain") ||
            comment.content.toLowerCase().includes("document"),
        ).length
      );
    }, 0);
    const knowledgeSharing =
      (knowledgeSharingComments / totalComments) * 100 || 0;

    return {
      codeReviewParticipation,
      pullRequestInteractions,
      commentFrequency,
      responseTime,
      collaborationBalance,
      knowledgeSharing,
    };
  }

  /**
   * Detect collaboration patterns in the codebase
   * @param commits - Array of git commits
   * @param pullRequests - Array of pull requests
   * @param codeReviews - Array of code reviews
   * @returns Array of collaboration patterns
   */
  private detectCollaborationPatterns(
    commits: GitCommit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): CollaborationPattern[] {
    const patterns: CollaborationPattern[] = [];

    // Pattern 1: Frequent reviewers
    const reviewerCounts: { [key: string]: number } = {};
    codeReviews.forEach((review) => {
      reviewerCounts[review.reviewer] =
        (reviewerCounts[review.reviewer] || 0) + 1;
    });

    const frequentReviewers = Object.entries(reviewerCounts)
      .filter(([_, count]) => count > 3)
      .map(([reviewer, count]) => ({ reviewer, count }));

    if (frequentReviewers.length > 0) {
      patterns.push({
        id: "frequent_reviewers",
        type: "code_review",
        frequency: frequentReviewers.length,
        qualityScore: 85,
        participants: frequentReviewers.map((r) => r.reviewer),
        evidence: frequentReviewers.map(
          (r) => `${r.reviewer} reviewed ${r.count} pull requests`,
        ),
      });
    }

    // Pattern 2: Collaborative PR authors
    const authorPRCounts: { [key: string]: number } = {};
    pullRequests.forEach((pr) => {
      authorPRCounts[pr.author] = (authorPRCounts[pr.author] || 0) + 1;
    });

    const collaborativeAuthors = Object.entries(authorPRCounts)
      .filter(([_, count]) => count > 2)
      .map(([author, count]) => ({ author, count }));

    if (collaborativeAuthors.length > 0) {
      patterns.push({
        id: "collaborative_authors",
        type: "pull_request",
        frequency: collaborativeAuthors.length,
        qualityScore: 80,
        participants: collaborativeAuthors.map((a) => a.author),
        evidence: collaborativeAuthors.map(
          (a) => `${a.author} created ${a.count} pull requests`,
        ),
      });
    }

    // Pattern 3: Active commenters
    const commenterCounts: { [key: string]: number } = {};
    pullRequests.forEach((pr) => {
      pr.comments.forEach((comment) => {
        commenterCounts[comment.author] =
          (commenterCounts[comment.author] || 0) + 1;
      });
    });

    const activeCommenters = Object.entries(commenterCounts)
      .filter(([_, count]) => count > 5)
      .map(([commenter, count]) => ({ commenter, count }));

    if (activeCommenters.length > 0) {
      patterns.push({
        id: "active_commenters",
        type: "discussion",
        frequency: activeCommenters.length,
        qualityScore: 75,
        participants: activeCommenters.map((c) => c.commenter),
        evidence: activeCommenters.map(
          (c) => `${c.commenter} made ${c.count} comments`,
        ),
      });
    }

    // Pattern 4: Mentoring relationships
    const mentoringPairs: {
      [key: string]: { mentor: string; mentee: string; interactions: number };
    } = {};

    pullRequests.forEach((pr) => {
      const prAuthor = pr.author;
      pr.comments.forEach((comment) => {
        if (comment.author !== prAuthor) {
          const key = [comment.author, prAuthor].sort().join("-");
          if (!mentoringPairs[key]) {
            mentoringPairs[key] = {
              mentor: comment.author,
              mentee: prAuthor,
              interactions: 0,
            };
          }
          mentoringPairs[key].interactions++;
        }
      });
    });

    const mentoringRelationships = Object.values(mentoringPairs).filter(
      (pair) => pair.interactions > 2,
    );

    if (mentoringRelationships.length > 0) {
      patterns.push({
        id: "mentoring_relationships",
        type: "mentoring",
        frequency: mentoringRelationships.length,
        qualityScore: 90,
        participants: mentoringRelationships.flatMap((p) => [
          p.mentor,
          p.mentee,
        ]),
        evidence: mentoringRelationships.map(
          (p) =>
            `${p.mentor} mentored ${p.mentee} in ${p.interactions} interactions`,
        ),
      });
    }

    return patterns;
  }

  /**
   * Analyze team dynamics based on collaboration data
   * @param pullRequests - Array of pull requests
   * @param codeReviews - Array of code reviews
   * @returns Team dynamics analysis
   */
  private analyzeTeamDynamics(
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): TeamDynamics {
    // Communication efficiency (based on PR merge times and comment resolution)
    let totalMergeTime = 0;
    let mergedPRCount = 0;
    pullRequests.forEach((pr) => {
      if (pr.mergedAt) {
        const created = new Date(pr.createdAt);
        const merged = new Date(pr.mergedAt);
        totalMergeTime +=
          (merged.getTime() - created.getTime()) / (1000 * 60 * 60); // Convert to hours
        mergedPRCount++;
      }
    });
    const avgMergeTime = mergedPRCount > 0 ? totalMergeTime / mergedPRCount : 0;
    const communicationEfficiency = Math.max(0, 100 - avgMergeTime / 24); // Assume 24h as baseline

    // Conflict resolution (based on PR rejection rate and comment sentiment)
    const closedPRs = pullRequests.filter(
      (pr) => pr.status === "closed",
    ).length;
    const conflictResolution =
      pullRequests.length > 0
        ? 100 - (closedPRs / pullRequests.length) * 100
        : 100;

    // Knowledge distribution (based on code review participation)
    const uniqueReviewers = [
      ...new Set(codeReviews.map((review) => review.reviewer)),
    ];
    const knowledgeDistribution = Math.min(100, uniqueReviewers.length * 10);

    // Team cohesion (based on cross-reviewing patterns)
    const reviewerPairs: { [key: string]: number } = {};
    codeReviews.forEach((review) => {
      pullRequests
        .filter((pr) => pr.id === review.pullRequestId)
        .forEach((pr) => {
          if (review.reviewer !== pr.author) {
            const key = [review.reviewer, pr.author].sort().join("-");
            reviewerPairs[key] = (reviewerPairs[key] || 0) + 1;
          }
        });
    });
    const teamCohesion = Math.min(100, Object.keys(reviewerPairs).length * 5);

    // Leadership patterns
    const leadershipPatterns: LeadershipPattern[] = [];
    const reviewerActivity: {
      [key: string]: { reviews: number; mentoring: number; decisions: number };
    } = {};

    codeReviews.forEach((review) => {
      if (!reviewerActivity[review.reviewer]) {
        reviewerActivity[review.reviewer] = {
          reviews: 0,
          mentoring: 0,
          decisions: 0,
        };
      }
      reviewerActivity[review.reviewer].reviews++;

      // Count mentoring comments
      reviewerActivity[review.reviewer].mentoring += review.comments.filter(
        (comment) =>
          comment.content.toLowerCase().includes("suggest") ||
          comment.content.toLowerCase().includes("recommend") ||
          comment.content.toLowerCase().includes("should"),
      ).length;
    });

    // Identify leaders based on activity
    Object.entries(reviewerActivity)
      .sort((a, b) => b[1].reviews - a[1].reviews)
      .slice(0, 3)
      .forEach(([reviewer, activity]) => {
        leadershipPatterns.push({
          leader: reviewer,
          influenceScore: Math.min(100, activity.reviews * 2),
          mentoringActivities: activity.mentoring,
          decisionMakingInvolvement: activity.reviews,
        });
      });

    return {
      communicationEfficiency,
      conflictResolution,
      knowledgeDistribution,
      teamCohesion,
      leadershipPatterns,
    };
  }

  /**
   * Calculate collaboration score based on metrics and patterns
   * @param metrics - Collaboration metrics
   * @param patterns - Collaboration patterns
   * @returns Collaboration score (0-100, where higher means better collaboration)
   */
  private calculateCollaborationScore(
    metrics: CollaborationMetrics,
    patterns: CollaborationPattern[],
  ): number {
    let score = 50; // Start with neutral score

    // Add metrics-based scores (0-40 points)
    score += (metrics.codeReviewParticipation / 100) * 10;
    score += (metrics.pullRequestInteractions / 100) * 10;
    score += Math.min(10, metrics.commentFrequency); // Cap at 10 points
    score += Math.max(0, 10 - metrics.responseTime / 24); // Faster responses = higher score
    score += (metrics.collaborationBalance / 100) * 10;

    // Add pattern-based scores (0-30 points)
    const patternQuality =
      patterns.reduce((sum, pattern) => sum + pattern.qualityScore, 0) /
        patterns.length || 0;
    score += (patternQuality / 100) * 30;

    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate confidence score for the analysis
   * @param commits - Array of git commits
   * @param pullRequests - Array of pull requests
   * @param codeReviews - Array of code reviews
   * @returns Confidence score (0-100)
   */
  private calculateConfidenceScore(
    commits: GitCommit[],
    pullRequests: PullRequest[],
    codeReviews: CodeReview[],
  ): number {
    // Base confidence
    let confidence = 70;

    // Adjust based on data volume
    if (commits.length < 10) {
      confidence -= 20; // Lower confidence with fewer commits
    } else if (commits.length < 50) {
      confidence -= 10; // Slightly lower confidence
    }

    if (pullRequests.length < 5) {
      confidence -= 15; // Lower confidence with fewer pull requests
    }

    if (codeReviews.length < 10) {
      confidence -= 10; // Lower confidence with fewer code reviews
    }

    // Adjust based on data quality
    const prsWithReviewers = pullRequests.filter(
      (pr) => pr.reviewers.length > 0,
    ).length;
    const reviewRate =
      pullRequests.length > 0
        ? (prsWithReviewers / pullRequests.length) * 100
        : 0;
    if (reviewRate < 50) {
      confidence -= 10; // Lower confidence with poor review participation
    }

    return Math.max(0, Math.min(100, confidence));
  }

  /**
   * Generate analysis summary
   * @param collaborationScore - Collaboration score
   * @param metrics - Collaboration metrics
   * @param dynamics - Team dynamics
   * @returns Analysis summary
   */
  private generateAnalysisSummary(
    collaborationScore: number,
    metrics: CollaborationMetrics,
    dynamics: TeamDynamics,
  ): string {
    const collaborationLevel =
      collaborationScore >= 80
        ? "excellent"
        : collaborationScore >= 60
          ? "good"
          : collaborationScore >= 40
            ? "moderate"
            : "poor";

    const patternCount = dynamics.leadershipPatterns.length;

    return (
      `Collaboration analysis complete. Overall collaboration score: ${collaborationScore.toFixed(1)}/100 (${collaborationLevel}). ` +
      `Key metrics: ${metrics.codeReviewParticipation.toFixed(1)}% code review participation, ` +
      `${metrics.pullRequestInteractions.toFixed(1)}% PR interaction rate, ` +
      `${metrics.commentFrequency.toFixed(1)} comments per commit. ` +
      `Team dynamics show ${dynamics.communicationEfficiency.toFixed(1)}% communication efficiency ` +
      `and ${patternCount} identified leadership patterns. ` +
      `The team demonstrates ${collaborationScore >= 70 ? "strong" : collaborationScore >= 40 ? "moderate" : "limited"} collaboration quality.`
    );
  }

  /**
   * Validate collaboration analysis results
   * @param results - Collaboration analysis results
   * @returns Boolean indicating if results are valid
   */
  public validateResults(results: CollaborationAnalysisResult): boolean {
    try {
      // Validate collaboration score
      if (results.collaborationScore < 0 || results.collaborationScore > 100) {
        return false;
      }

      // Validate confidence score
      if (results.confidenceScore < 0 || results.confidenceScore > 100) {
        return false;
      }

      // Validate collaboration metrics structure
      if (typeof results.collaborationMetrics !== "object") {
        return false;
      }

      // Validate collaboration patterns array
      if (!Array.isArray(results.collaborationPatterns)) {
        return false;
      }

      // Validate team dynamics structure
      if (typeof results.teamDynamics !== "object") {
        return false;
      }

      // Validate summary
      if (typeof results.analysisSummary !== "string") {
        return false;
      }

      return true;
    } catch (error) {
      logger.error("Failed to validate collaboration analysis results", {
        error: error.message,
      });
      return false;
    }
  }
}

export default CollaborationAnalyzer;
