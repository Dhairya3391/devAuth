import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "authorship-verifier" });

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

interface FileHistory {
  path: string;
  content: string;
  lastModified: string;
  authorHistory: Array<{
    author: string;
    timestamp: string;
    linesAdded: number;
    linesRemoved: number;
  }>;
}

interface AuthorshipEvidence {
  file: string;
  author: string;
  consistencyScore: number;
  evidence: string[];
}

interface AuthorshipResult {
  authenticityScore: number;
  analysisSummary: string;
  authorshipEvidence: AuthorshipEvidence[];
  consistencyMetrics: {
    authorConsistency: number;
    commitFrequency: number;
    styleConsistency: number;
  };
  confidenceScore: number;
}

export class AuthorshipVerifier {
  /**
   * Verify code authorship based on commit history and file content
   * @param commits - Array of commit objects
   * @param files - Array of file history objects
   * @returns Analysis result with authorship verification metrics
   */
  static async verifyAuthorship(
    commits: Commit[],
    files: FileHistory[],
  ): Promise<AuthorshipResult> {
    try {
      logger.info("Verifying code authorship", {
        commitCount: commits.length,
        fileCount: files.length,
      });

      const authorshipEvidence: AuthorshipEvidence[] = [];
      let totalConsistencyScore = 0;
      let evidenceCount = 0;

      // Group commits by author
      const commitsByAuthor: Record<string, Commit[]> = {};
      commits.forEach((commit) => {
        if (!commitsByAuthor[commit.author]) {
          commitsByAuthor[commit.author] = [];
        }
        commitsByAuthor[commit.author].push(commit);
      });

      // Analyze each file for authorship consistency
      for (const file of files) {
        const evidence: string[] = [];
        let consistencyScore = 0;

        // Check if file has author history
        if (file.authorHistory && file.authorHistory.length > 0) {
          // Check author consistency
          const authors = file.authorHistory.map((history) => history.author);
          const uniqueAuthors = [...new Set(authors)];

          if (uniqueAuthors.length === 1) {
            evidence.push(`Single author history: ${uniqueAuthors[0]}`);
            consistencyScore += 0.3;
          } else {
            evidence.push(
              `Multiple authors in history: ${uniqueAuthors.join(", ")}`,
            );
          }

          // Check for consistent commit patterns
          const fileAuthors = file.authorHistory.map((h) => h.author);
          const commitAuthors = commits.map((c) => c.author);

          // Find common authors between file history and commits
          const commonAuthors = fileAuthors.filter((author) =>
            commitAuthors.includes(author),
          );
          if (commonAuthors.length > 0) {
            evidence.push(
              `Author history matches commit history: ${commonAuthors.join(", ")}`,
            );
            consistencyScore += 0.2;
          }

          // Check commit frequency consistency
          const fileAuthor = fileAuthors[0];
          const authorCommits = commitsByAuthor[fileAuthor] || [];
          if (authorCommits.length > 0) {
            evidence.push(
              `Author has ${authorCommits.length} commits in repository`,
            );
            consistencyScore += 0.2;
          }
        }

        // Check file content for authorship clues
        const contentEvidence = this.analyzeContentForAuthorship(file.content);
        evidence.push(...contentEvidence);
        consistencyScore += contentEvidence.length * 0.1;

        // Create authorship evidence record
        const evidenceRecord: AuthorshipEvidence = {
          file: file.path,
          author:
            file.authorHistory.length > 0
              ? file.authorHistory[0].author
              : "Unknown",
          consistencyScore,
          evidence,
        };

        authorshipEvidence.push(evidenceRecord);
        totalConsistencyScore += consistencyScore;
        evidenceCount++;
      }

      // Calculate consistency metrics
      const authorConsistency =
        this.calculateAuthorConsistency(commitsByAuthor);
      const commitFrequency = this.calculateCommitFrequency(commits);
      const styleConsistency = this.calculateStyleConsistency(files);

      // Calculate authenticity score (0-100, higher is more authentic)
      const averageConsistency =
        evidenceCount > 0 ? totalConsistencyScore / evidenceCount : 0;
      const authenticityScore = Math.min(100, averageConsistency * 100);

      const analysisSummary = `Authorship verification completed. Analyzed ${files.length} files with ${commits.length} commits.`;

      const result: AuthorshipResult = {
        authenticityScore,
        analysisSummary,
        authorshipEvidence,
        consistencyMetrics: {
          authorConsistency,
          commitFrequency,
          styleConsistency,
        },
        confidenceScore: averageConsistency,
      };

      logger.info("Authorship verification completed", {
        authenticityScore,
        fileCount: files.length,
      });

      return result;
    } catch (error) {
      logger.error("Failed to verify authorship", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }

  /**
   * Analyze content for authorship clues
   * @param content - File content to analyze
   * @returns Array of evidence strings
   */
  private static analyzeContentForAuthorship(content: string): string[] {
    const evidence: string[] = [];
    const lines = content.split("\n");

    // Look for personal coding patterns
    const personalPatterns = [
      {
        pattern: /console\.log\([^)]*debug/i,
        description: "Debug logging pattern",
      },
      { pattern: /\/\/\s*[A-Z][a-z]+:/, description: "Personal comment style" },
      { pattern: /TODO\([^)]+\)/, description: "Personal TODO format" },
    ];

    personalPatterns.forEach(({ pattern, description }) => {
      if (pattern.test(content)) {
        evidence.push(`Personal coding pattern detected: ${description}`);
      }
    });

    // Check for consistent indentation
    const spaceLines = lines.filter((line) => /^ {2,}/.test(line));
    const tabLines = lines.filter((line) => /^\t+/.test(line));

    if (spaceLines.length > tabLines.length * 2) {
      evidence.push("Consistent space-based indentation detected");
    } else if (tabLines.length > spaceLines.length * 2) {
      evidence.push("Consistent tab-based indentation detected");
    }

    return evidence;
  }

  /**
   * Calculate author consistency metric
   * @param commitsByAuthor - Commits grouped by author
   * @returns Author consistency score (0-1)
   */
  private static calculateAuthorConsistency(
    commitsByAuthor: Record<string, Commit[]>,
  ): number {
    const authorCount = Object.keys(commitsByAuthor).length;
    const totalCommits = Object.values(commitsByAuthor).reduce(
      (sum, commits) => sum + commits.length,
      0,
    );

    if (authorCount === 0 || totalCommits === 0) return 0;

    // Higher score for fewer authors with more commits each
    const avgCommitsPerAuthor = totalCommits / authorCount;
    return Math.min(1, avgCommitsPerAuthor / 10);
  }

  /**
   * Calculate commit frequency metric
   * @param commits - Array of commits
   * @returns Commit frequency score (0-1)
   */
  private static calculateCommitFrequency(commits: Commit[]): number {
    if (commits.length === 0) return 0;

    // Sort commits by date
    const sortedCommits = [...commits].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    const firstCommit = new Date(sortedCommits[0].date);
    const lastCommit = new Date(sortedCommits[sortedCommits.length - 1].date);
    const timeSpan =
      (lastCommit.getTime() - firstCommit.getTime()) / (1000 * 60 * 60 * 24); // Days

    if (timeSpan === 0) return 1;

    // Commits per day
    const commitsPerDay = commits.length / timeSpan;
    return Math.min(1, commitsPerDay / 5); // Normalize to 0-1 range
  }

  /**
   * Calculate style consistency metric
   * @param files - Array of file history objects
   * @returns Style consistency score (0-1)
   */
  private static calculateStyleConsistency(files: FileHistory[]): number {
    if (files.length === 0) return 0;

    // Check for consistent naming conventions, formatting, etc.
    let consistentFiles = 0;

    files.forEach((file) => {
      const lines = file.content.split("\n");
      const spaceLines = lines.filter((line) => /^ {2,}/.test(line));
      const tabLines = lines.filter((line) => /^\t+/.test(line));

      // Consider consistent if one style dominates
      if (
        Math.abs(spaceLines.length - tabLines.length) >
        Math.min(spaceLines.length, tabLines.length)
      ) {
        consistentFiles++;
      }
    });

    return consistentFiles / files.length;
  }
}
