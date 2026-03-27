import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "authorship-verifier" });

export interface AuthorshipVerificationResult {
  authenticityScore: number;
  authorshipEvidence: AuthorshipEvidence;
  consistencyMetrics: ConsistencyMetrics;
  confidenceScore: number;
  analysisSummary: string;
}

export interface AuthorshipEvidence {
  commitPatterns: CommitPattern[];
  codingStyle: CodingStyle;
  fileOwnership: FileOwnership[];
  collaborationPatterns: CollaborationPattern[];
  timePatterns: TimePattern;
}

export interface CommitPattern {
  id: string;
  type: string;
  frequency: number;
  consistency: number;
  evidence: string[];
}

export interface CodingStyle {
  indentationStyle: string;
  namingConventions: { [key: string]: number };
  commentStyle: string;
  lineLengthPreferences: number[];
  complexityPreferences: number[];
}

export interface FileOwnership {
  filePath: string;
  ownershipPercentage: number;
  modificationHistory: ModificationRecord[];
}

export interface ModificationRecord {
  timestamp: string;
  type: string;
  linesAdded: number;
  linesRemoved: number;
}

export interface CollaborationPattern {
  collaborator: string;
  interactionFrequency: number;
  typicalInteractionType: string;
  timeOverlap: number;
}

export interface TimePattern {
  workHours: string;
  weekendActivity: number;
  holidayActivity: number;
  timezoneConsistency: number;
}

export interface ConsistencyMetrics {
  codingStyleConsistency: number;
  commitMessageConsistency: number;
  fileInteractionConsistency: number;
  temporalConsistency: number;
  overallConsistency: number;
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

export interface GitFile {
  path: string;
  content: string;
  language: string;
  lastModified: string;
  authorHistory: AuthorHistory[];
}

export interface AuthorHistory {
  author: string;
  timestamp: string;
  linesAdded: number;
  linesRemoved: number;
}

export class AuthorshipVerifier {
  constructor() {}

  /**
   * Verify code authorship based on git history and coding patterns
   * @param commits - Array of git commits
   * @param files - Array of git files with history
   * @returns Authorship verification results
   */
  public async verifyAuthorship(
    commits: GitCommit[],
    files: GitFile[],
  ): Promise<AuthorshipVerificationResult> {
    try {
      logger.info("Verifying code authorship", {
        commitCount: commits.length,
        fileCount: files.length,
      });

      // Analyze commit patterns
      const commitPatterns = this.analyzeCommitPatterns(commits);

      // Analyze coding style consistency
      const codingStyle = this.analyzeCodingStyle(files);

      // Analyze file ownership patterns
      const fileOwnership = this.analyzeFileOwnership(files);

      // Analyze collaboration patterns
      const collaborationPatterns = this.analyzeCollaborationPatterns(commits);

      // Analyze time patterns
      const timePatterns = this.analyzeTimePatterns(commits);

      // Compile authorship evidence
      const authorshipEvidence: AuthorshipEvidence = {
        commitPatterns,
        codingStyle,
        fileOwnership,
        collaborationPatterns,
        timePatterns,
      };

      // Calculate consistency metrics
      const consistencyMetrics =
        this.calculateConsistencyMetrics(authorshipEvidence);

      // Calculate authenticity score
      const authenticityScore = this.calculateAuthenticityScore(
        authorshipEvidence,
        consistencyMetrics,
      );

      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(commits, files);

      // Generate summary
      const analysisSummary = this.generateAnalysisSummary(
        authenticityScore,
        consistencyMetrics,
        authorshipEvidence,
      );

      logger.info("Authorship verification completed successfully", {
        authenticityScore,
        consistencyScore: consistencyMetrics.overallConsistency,
      });

      return {
        authenticityScore,
        authorshipEvidence,
        consistencyMetrics,
        confidenceScore,
        analysisSummary,
      };
    } catch (error) {
      logger.error("Failed to verify authorship", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Analyze commit patterns for consistency
   * @param commits - Array of git commits
   * @returns Array of commit patterns
   */
  private analyzeCommitPatterns(commits: GitCommit[]): CommitPattern[] {
    const patterns: CommitPattern[] = [];

    // Analyze commit frequency patterns
    const commitsPerDay: { [key: string]: number } = {};
    const commitMessages: string[] = [];
    const commitSizes: number[] = [];

    commits.forEach((commit) => {
      const date = new Date(commit.date).toISOString().split("T")[0];
      commitsPerDay[date] = (commitsPerDay[date] || 0) + 1;
      commitMessages.push(commit.message);
      commitSizes.push(commit.linesAdded + commit.linesRemoved);
    });

    // Daily commit frequency consistency
    const dailyFrequencies = Object.values(commitsPerDay);
    const avgDailyFrequency =
      dailyFrequencies.reduce((a, b) => a + b, 0) / dailyFrequencies.length;
    const frequencyVariance =
      dailyFrequencies.reduce(
        (a, b) => a + Math.pow(b - avgDailyFrequency, 2),
        0,
      ) / dailyFrequencies.length;

    patterns.push({
      id: "commit_frequency",
      type: "frequency",
      frequency: avgDailyFrequency,
      consistency: 100 - Math.min(100, frequencyVariance * 10),
      evidence: [
        `Average ${avgDailyFrequency.toFixed(1)} commits per day`,
        `Variance: ${frequencyVariance.toFixed(2)}`,
      ],
    });

    // Commit message consistency
    const messageLengths = commitMessages.map((msg) => msg.length);
    const avgMessageLength =
      messageLengths.reduce((a, b) => a + b, 0) / messageLengths.length;
    const messageVariance =
      messageLengths.reduce(
        (a, b) => a + Math.pow(b - avgMessageLength, 2),
        0,
      ) / messageLengths.length;

    patterns.push({
      id: "commit_message_consistency",
      type: "message_style",
      frequency: commitMessages.length,
      consistency: 100 - Math.min(100, messageVariance / 10),
      evidence: [
        `Average message length: ${avgMessageLength.toFixed(1)} characters`,
        `Message style consistency: ${(100 - Math.min(100, messageVariance / 10)).toFixed(1)}%`,
      ],
    });

    // Commit size consistency
    const avgCommitSize =
      commitSizes.reduce((a, b) => a + b, 0) / commitSizes.length;
    const sizeVariance =
      commitSizes.reduce((a, b) => a + Math.pow(b - avgCommitSize, 2), 0) /
      commitSizes.length;

    patterns.push({
      id: "commit_size_consistency",
      type: "commit_size",
      frequency: commitSizes.length,
      consistency: 100 - Math.min(100, sizeVariance / 100),
      evidence: [
        `Average commit size: ${avgCommitSize.toFixed(1)} lines`,
        `Size consistency: ${(100 - Math.min(100, sizeVariance / 100)).toFixed(1)}%`,
      ],
    });

    return patterns;
  }

  /**
   * Analyze coding style consistency
   * @param files - Array of git files
   * @returns Coding style analysis
   */
  private analyzeCodingStyle(files: GitFile[]): CodingStyle {
    const indentationStyles: { [key: string]: number } = {};
    const namingConventions: { [key: string]: number } = {};
    const lineLengths: number[] = [];
    const complexities: number[] = [];

    files.forEach((file) => {
      const lines = file.content.split("\n");

      // Analyze indentation (spaces vs tabs)
      let spaceLines = 0;
      let tabLines = 0;
      lines.forEach((line) => {
        if (line.startsWith("    "))
          spaceLines++; // 4 spaces
        else if (line.startsWith("  "))
          spaceLines++; // 2 spaces
        else if (line.startsWith("\t")) tabLines++;
      });

      if (spaceLines > tabLines) {
        indentationStyles["spaces"] = (indentationStyles["spaces"] || 0) + 1;
      } else if (tabLines > spaceLines) {
        indentationStyles["tabs"] = (indentationStyles["tabs"] || 0) + 1;
      } else {
        indentationStyles["mixed"] = (indentationStyles["mixed"] || 0) + 1;
      }

      // Analyze line lengths
      lines.forEach((line) => {
        lineLengths.push(line.length);
      });

      // Analyze complexity (simplified)
      const functions = (file.content.match(/\bfunction\s+\w+\s*\(/g) || [])
        .length;
      complexities.push(functions);
    });

    return {
      indentationStyle:
        Object.keys(indentationStyles).sort(
          (a, b) => indentationStyles[b] - indentationStyles[a],
        )[0] || "mixed",
      namingConventions: namingConventions,
      commentStyle: "mixed", // Simplified for now
      lineLengthPreferences: lineLengths,
      complexityPreferences: complexities,
    };
  }

  /**
   * Analyze file ownership patterns
   * @param files - Array of git files
   * @returns Array of file ownership records
   */
  private analyzeFileOwnership(files: GitFile[]): FileOwnership[] {
    const ownerships: FileOwnership[] = [];

    files.forEach((file) => {
      if (file.authorHistory.length === 0) return;

      // Calculate ownership percentage for primary author
      const authorChanges: { [key: string]: number } = {};
      file.authorHistory.forEach((record) => {
        authorChanges[record.author] =
          (authorChanges[record.author] || 0) +
          (record.linesAdded + record.linesRemoved);
      });

      const totalChanges = Object.values(authorChanges).reduce(
        (a, b) => a + b,
        0,
      );
      const primaryAuthor = Object.keys(authorChanges).sort(
        (a, b) => authorChanges[b] - authorChanges[a],
      )[0];
      const primaryAuthorChanges = authorChanges[primaryAuthor] || 0;
      const ownershipPercentage =
        totalChanges > 0 ? (primaryAuthorChanges / totalChanges) * 100 : 0;

      ownerships.push({
        filePath: file.path,
        ownershipPercentage,
        modificationHistory: file.authorHistory.slice(0, 10).map((record) => ({
          timestamp: record.timestamp,
          type: "modification",
          linesAdded: record.linesAdded,
          linesRemoved: record.linesRemoved,
        })),
      });
    });

    return ownerships;
  }

  /**
   * Analyze collaboration patterns
   * @param commits - Array of git commits
   * @returns Array of collaboration patterns
   */
  private analyzeCollaborationPatterns(
    commits: GitCommit[],
  ): CollaborationPattern[] {
    const collaborationMap: {
      [key: string]: { interactions: number; timeOverlap: number[] };
    } = {};

    // Group commits by author
    const commitsByAuthor: { [key: string]: GitCommit[] } = {};
    commits.forEach((commit) => {
      if (!commitsByAuthor[commit.author]) {
        commitsByAuthor[commit.author] = [];
      }
      commitsByAuthor[commit.author].push(commit);
    });

    // Analyze interactions between authors
    const authors = Object.keys(commitsByAuthor);
    authors.forEach((author) => {
      const authorCommits = commitsByAuthor[author];
      const authorDates = authorCommits.map((c) => new Date(c.date));

      authors.forEach((otherAuthor) => {
        if (author === otherAuthor) return;

        const key = [author, otherAuthor].sort().join("-");
        if (!collaborationMap[key]) {
          collaborationMap[key] = { interactions: 0, timeOverlap: [] };
        }

        const otherAuthorCommits = commitsByAuthor[otherAuthor];
        const otherAuthorDates = otherAuthorCommits.map(
          (c) => new Date(c.date),
        );

        // Count overlapping commits (within 24 hours)
        let interactions = 0;
        authorDates.forEach((authorDate) => {
          otherAuthorDates.forEach((otherDate) => {
            const timeDiff = Math.abs(
              authorDate.getTime() - otherDate.getTime(),
            );
            if (timeDiff < 24 * 60 * 60 * 1000) {
              // 24 hours
              interactions++;
              collaborationMap[key].timeOverlap.push(timeDiff);
            }
          });
        });

        collaborationMap[key].interactions += interactions;
      });
    });

    // Convert to CollaborationPattern array
    const patterns: CollaborationPattern[] = [];
    Object.entries(collaborationMap).forEach(([key, data]) => {
      const [author1, author2] = key.split("-");
      const avgTimeOverlap =
        data.timeOverlap.length > 0
          ? data.timeOverlap.reduce((a, b) => a + b, 0) /
            data.timeOverlap.length
          : 0;

      patterns.push({
        collaborator: `${author1} & ${author2}`,
        interactionFrequency: data.interactions,
        typicalInteractionType: "coordinated",
        timeOverlap: avgTimeOverlap,
      });
    });

    return patterns;
  }

  /**
   * Analyze time patterns in commit history
   * @param commits - Array of git commits
   * @returns Time pattern analysis
   */
  private analyzeTimePatterns(commits: GitCommit[]): TimePattern {
    const commitDates = commits.map((c) => new Date(c.date));
    const hours: number[] = [];
    let weekendActivity = 0;
    let holidayActivity = 0;

    commitDates.forEach((date) => {
      hours.push(date.getHours());

      // Weekend activity (Saturday = 6, Sunday = 0)
      if (date.getDay() === 0 || date.getDay() === 6) {
        weekendActivity++;
      }

      // Holiday activity (simplified - checking for Dec 25 and Jan 1)
      const month = date.getMonth() + 1;
      const day = date.getDate();
      if ((month === 12 && day === 25) || (month === 1 && day === 1)) {
        holidayActivity++;
      }
    });

    // Work hours analysis (assuming 9-17 as typical work hours)
    const workHourCommits = hours.filter((h) => h >= 9 && h <= 17).length;
    const workHours = `${Math.min(...hours)}-${Math.max(...hours)}`;

    // Timezone consistency (simplified)
    const timezoneOffsets = commitDates.map((d) => d.getTimezoneOffset());
    const uniqueTimezones = [...new Set(timezoneOffsets)];
    const timezoneConsistency =
      uniqueTimezones.length <= 2 ? 90 : 100 - uniqueTimezones.length * 5;

    return {
      workHours,
      weekendActivity: (weekendActivity / commits.length) * 100,
      holidayActivity: (holidayActivity / commits.length) * 100,
      timezoneConsistency: Math.max(0, timezoneConsistency),
    };
  }

  /**
   * Calculate consistency metrics
   * @param evidence - Authorship evidence
   * @returns Consistency metrics
   */
  private calculateConsistencyMetrics(
    evidence: AuthorshipEvidence,
  ): ConsistencyMetrics {
    // Calculate coding style consistency
    const codingStyleConsistency =
      evidence.codingStyle.indentationStyle !== "mixed" ? 85 : 40;

    // Calculate commit message consistency (simplified)
    const commitPatternConsistency =
      evidence.commitPatterns.reduce(
        (sum, pattern) => sum + pattern.consistency,
        0,
      ) / evidence.commitPatterns.length;

    // Calculate file interaction consistency
    const ownershipConsistency =
      evidence.fileOwnership.reduce(
        (sum, ownership) => sum + ownership.ownershipPercentage,
        0,
      ) / evidence.fileOwnership.length;

    // Calculate temporal consistency
    const temporalConsistency = evidence.timePatterns.timezoneConsistency;

    // Calculate overall consistency
    const overallConsistency =
      (codingStyleConsistency +
        commitPatternConsistency +
        ownershipConsistency +
        temporalConsistency) /
      4;

    return {
      codingStyleConsistency,
      commitMessageConsistency: commitPatternConsistency,
      fileInteractionConsistency: ownershipConsistency,
      temporalConsistency,
      overallConsistency,
    };
  }

  /**
   * Calculate authenticity score based on evidence and consistency
   * @param evidence - Authorship evidence
   * @param metrics - Consistency metrics
   * @returns Authenticity score (0-100, where higher means more authentic)
   */
  private calculateAuthenticityScore(
    evidence: AuthorshipEvidence,
    metrics: ConsistencyMetrics,
  ): number {
    let score = 50; // Start with neutral score

    // Add consistency metrics (0-30 points)
    score += (metrics.overallConsistency / 100) * 30;

    // Add commit pattern consistency (0-20 points)
    const commitConsistency =
      evidence.commitPatterns.reduce(
        (sum, pattern) => sum + pattern.consistency,
        0,
      ) / evidence.commitPatterns.length;
    score += (commitConsistency / 100) * 20;

    // Add file ownership consistency (0-20 points)
    const ownershipConsistency =
      evidence.fileOwnership.reduce(
        (sum, ownership) =>
          sum +
          (ownership.ownershipPercentage > 70
            ? 100
            : ownership.ownershipPercentage),
        0,
      ) / evidence.fileOwnership.length;
    score += (ownershipConsistency / 100) * 20;

    // Subtract inconsistency penalties
    if (evidence.codingStyle.indentationStyle === "mixed") {
      score -= 10;
    }

    if (evidence.timePatterns.timezoneConsistency < 50) {
      score -= 15;
    }

    if (evidence.timePatterns.weekendActivity > 30) {
      // High weekend activity might indicate different work patterns, not necessarily inauthentic
      // Just reduce slightly
      score -= 5;
    }

    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate confidence score for the analysis
   * @param commits - Array of git commits
   * @param files - Array of git files
   * @returns Confidence score (0-100)
   */
  private calculateConfidenceScore(
    commits: GitCommit[],
    files: GitFile[],
  ): number {
    // Base confidence
    let confidence = 80;

    // Adjust based on commit count
    if (commits.length < 10) {
      confidence -= 20; // Lower confidence with fewer commits
    } else if (commits.length < 50) {
      confidence -= 10; // Slightly lower confidence
    }

    // Adjust based on file count
    if (files.length < 5) {
      confidence -= 15; // Lower confidence with fewer files
    }

    // Adjust based on commit message quality
    const commitsWithMessages = commits.filter(
      (c) => c.message && c.message.trim().length > 10,
    ).length;
    const messageQuality = (commitsWithMessages / commits.length) * 100;
    if (messageQuality < 50) {
      confidence -= 10; // Lower confidence with poor commit messages
    }

    return Math.max(0, Math.min(100, confidence));
  }

  /**
   * Generate analysis summary
   * @param authenticityScore - Authenticity score
   * @param consistencyMetrics - Consistency metrics
   * @param evidence - Authorship evidence
   * @returns Analysis summary
   */
  private generateAnalysisSummary(
    authenticityScore: number,
    consistencyMetrics: ConsistencyMetrics,
    evidence: AuthorshipEvidence,
  ): string {
    const consistencyLevel =
      consistencyMetrics.overallConsistency >= 80
        ? "high"
        : consistencyMetrics.overallConsistency >= 60
          ? "moderate"
          : "low";

    const collaborationCount = evidence.collaborationPatterns.length;
    const primaryFileOwnership = evidence.fileOwnership.filter(
      (o) => o.ownershipPercentage > 70,
    ).length;

    return (
      `Authorship verification complete. Authenticity score: ${authenticityScore.toFixed(1)}/100. ` +
      `Consistency level: ${consistencyLevel} (${consistencyMetrics.overallConsistency.toFixed(1)}%). ` +
      `Found consistent patterns in ${evidence.commitPatterns.filter((p) => p.consistency > 70).length} out of ${evidence.commitPatterns.length} commit patterns. ` +
      `${collaborationCount} collaboration patterns detected. ` +
      `${primaryFileOwnership} files show strong single-author ownership. ` +
      `The code appears ${authenticityScore >= 70 ? "highly authentic" : authenticityScore >= 40 ? "moderately authentic" : "questionably authentic"}.`
    );
  }

  /**
   * Validate authorship verification results
   * @param results - Authorship verification results
   * @returns Boolean indicating if results are valid
   */
  public validateResults(results: AuthorshipVerificationResult): boolean {
    try {
      // Validate authenticity score
      if (results.authenticityScore < 0 || results.authenticityScore > 100) {
        return false;
      }

      // Validate confidence score
      if (results.confidenceScore < 0 || results.confidenceScore > 100) {
        return false;
      }

      // Validate authorship evidence structure
      if (typeof results.authorshipEvidence !== "object") {
        return false;
      }

      // Validate consistency metrics structure
      if (typeof results.consistencyMetrics !== "object") {
        return false;
      }

      // Validate summary
      if (typeof results.analysisSummary !== "string") {
        return false;
      }

      return true;
    } catch (error) {
      logger.error("Failed to validate authorship verification results", {
        error: error.message,
      });
      return false;
    }
  }
}

export default AuthorshipVerifier;
