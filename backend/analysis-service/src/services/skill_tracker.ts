import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "skill-tracker" });

export interface SkillProgressionResult {
  skillProgression: SkillProgression;
  progressionMetrics: ProgressionMetrics;
  confidenceScore: number;
  analysisSummary: string;
}

export interface SkillProgression {
  timeline: SkillTimelineEntry[];
  currentLevel: { [key: string]: SkillLevel };
  growthRate: { [key: string]: number };
  predictedMastery: { [key: string]: PredictedMastery };
  skillCategories: { [key: string]: string[] };
}

export interface SkillTimelineEntry {
  date: string;
  skills: { [key: string]: SkillLevel };
  projectCount: number;
  complexityScore: number;
  contributionScore: number;
}

export interface SkillLevel {
  level: number; // 1-10 scale
  confidence: number; // 0-100%
  evidence: string[];
  lastUpdated: string;
}

export interface PredictedMastery {
  skill: string;
  predictedLevel: number;
  timeToMastery: number; // days
  confidence: number;
}

export interface ProgressionMetrics {
  overallGrowth: number;
  consistencyScore: number;
  specializationScore: number;
  versatilityScore: number;
  learningVelocity: number;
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
  size: number;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  language: string;
  stars: number;
  forks: number;
  createdAt: string;
  lastUpdated: string;
  isFork: boolean;
}

export class SkillTracker {
  private skillKeywords: { [key: string]: string[] };

  constructor() {
    // Define skill keywords for different technologies and concepts
    this.skillKeywords = {
      frontend: [
        "react",
        "vue",
        "angular",
        "javascript",
        "typescript",
        "html",
        "css",
        "sass",
        "scss",
        "webpack",
        "babel",
      ],
      backend: [
        "node",
        "express",
        "python",
        "django",
        "flask",
        "java",
        "spring",
        "c#",
        "asp.net",
        "php",
        "laravel",
      ],
      database: [
        "sql",
        "mysql",
        "postgresql",
        "mongodb",
        "redis",
        "elasticsearch",
        "cassandra",
      ],
      devops: [
        "docker",
        "kubernetes",
        "aws",
        "azure",
        "gcp",
        "terraform",
        "jenkins",
        "ci/cd",
        "ansible",
      ],
      mobile: [
        "react-native",
        "flutter",
        "swift",
        "kotlin",
        "xamarin",
        "ionic",
      ],
      testing: [
        "jest",
        "mocha",
        "chai",
        "cypress",
        "selenium",
        "junit",
        "pytest",
      ],
      security: [
        "oauth",
        "jwt",
        "encryption",
        "ssl",
        "tls",
        "penetration",
        "vulnerability",
      ],
      architecture: [
        "microservices",
        "api",
        "rest",
        "graphql",
        "websocket",
        "serverless",
        "monolith",
      ],
      cloud: [
        "aws",
        "azure",
        "gcp",
        "lambda",
        "ec2",
        "s3",
        "cloudfront",
        "app engine",
      ],
      "machine-learning": [
        "tensorflow",
        "pytorch",
        "scikit-learn",
        "pandas",
        "numpy",
        "neural network",
      ],
    };
  }

  /**
   * Track skill progression based on code history and repositories
   * @param commits - Array of git commits
   * @param files - Array of git files
   * @param repositories - Array of repositories
   * @returns Skill progression analysis results
   */
  public async trackSkillProgression(
    commits: GitCommit[],
    files: GitFile[],
    repositories: Repository[],
  ): Promise<SkillProgressionResult> {
    try {
      logger.info("Tracking skill progression", {
        commitCount: commits.length,
        fileCount: files.length,
        repositoryCount: repositories.length,
      });

      // Analyze commits for skill indicators
      const commitSkills = this.analyzeCommitsForSkills(commits, files);

      // Analyze repositories for skill indicators
      const repositorySkills = this.analyzeRepositoriesForSkills(repositories);

      // Analyze files for skill indicators
      const fileSkills = this.analyzeFilesForSkills(files);

      // Combine all skill data
      const combinedSkills = this.combineSkillData(
        commitSkills,
        repositorySkills,
        fileSkills,
      );

      // Create timeline of skill progression
      const timeline = this.createSkillTimeline(combinedSkills, commits);

      // Calculate current skill levels
      const currentLevel = this.calculateCurrentSkillLevels(combinedSkills);

      // Calculate growth rates
      const growthRate = this.calculateGrowthRates(timeline);

      // Predict future mastery
      const predictedMastery = this.predictMastery(growthRate, currentLevel);

      // Categorize skills
      const skillCategories = this.categorizeSkills(Object.keys(currentLevel));

      // Compile skill progression data
      const skillProgression: SkillProgression = {
        timeline,
        currentLevel,
        growthRate,
        predictedMastery,
        skillCategories,
      };

      // Calculate progression metrics
      const progressionMetrics =
        this.calculateProgressionMetrics(skillProgression);

      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(
        commits,
        files,
        repositories,
      );

      // Generate summary
      const analysisSummary = this.generateAnalysisSummary(
        skillProgression,
        progressionMetrics,
      );

      logger.info("Skill progression tracking completed successfully", {
        skillCount: Object.keys(currentLevel).length,
        timelineEntries: timeline.length,
      });

      return {
        skillProgression,
        progressionMetrics,
        confidenceScore,
        analysisSummary,
      };
    } catch (error) {
      logger.error("Failed to track skill progression", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Analyze commits for skill indicators
   * @param commits - Array of git commits
   * @param files - Array of git files
   * @returns Skill analysis from commits
   */
  private analyzeCommitsForSkills(
    commits: GitCommit[],
    files: GitFile[],
  ): { [key: string]: any } {
    const skillData: { [key: string]: any } = {};

    // Analyze commit messages for skill keywords
    commits.forEach((commit) => {
      const message = commit.message.toLowerCase();
      const date = new Date(commit.date);

      Object.entries(this.skillKeywords).forEach(([category, keywords]) => {
        keywords.forEach((keyword) => {
          if (message.includes(keyword)) {
            if (!skillData[keyword]) {
              skillData[keyword] = {
                category,
                evidence: [],
                timestamps: [],
                commitCount: 0,
                complexityScore: 0,
              };
            }

            skillData[keyword].evidence.push(
              `Commit: ${commit.message.substring(0, 50)}...`,
            );
            skillData[keyword].timestamps.push(date);
            skillData[keyword].commitCount++;

            // Estimate complexity based on lines changed
            const complexity = Math.min(
              10,
              (commit.linesAdded + commit.linesRemoved) / 100,
            );
            skillData[keyword].complexityScore += complexity;
          }
        });
      });
    });

    // Analyze file types and extensions for additional skills
    files.forEach((file) => {
      const extension = file.path.split(".").pop()?.toLowerCase() || "";
      const language = file.language.toLowerCase();

      // Map file extensions to skills
      const extensionSkills: { [key: string]: string } = {
        ts: "typescript",
        tsx: "typescript",
        js: "javascript",
        jsx: "javascript",
        py: "python",
        java: "java",
        cs: "c#",
        go: "golang",
        rs: "rust",
        swift: "swift",
        kt: "kotlin",
        php: "php",
        rb: "ruby",
        sql: "sql",
      };

      const skill = extensionSkills[extension] || language;
      if (skill && skill !== "unknown") {
        if (!skillData[skill]) {
          skillData[skill] = {
            category: this.getSkillCategory(skill),
            evidence: [],
            timestamps: [],
            commitCount: 0,
            complexityScore: 0,
          };
        }

        const fileDate = new Date(file.lastModified);
        skillData[skill].evidence.push(`File: ${file.path}`);
        skillData[skill].timestamps.push(fileDate);
        skillData[skill].commitCount++;
        skillData[skill].complexityScore += Math.min(10, file.size / 1000);
      }
    });

    return skillData;
  }

  /**
   * Analyze repositories for skill indicators
   * @param repositories - Array of repositories
   * @returns Skill analysis from repositories
   */
  private analyzeRepositoriesForSkills(repositories: Repository[]): {
    [key: string]: any;
  } {
    const skillData: { [key: string]: any } = {};

    repositories.forEach((repo) => {
      const name = repo.name.toLowerCase();
      const fullName = repo.fullName.toLowerCase();
      const date = new Date(repo.createdAt);

      // Analyze repository name and full name for technology indicators
      Object.entries(this.skillKeywords).forEach(([category, keywords]) => {
        keywords.forEach((keyword) => {
          if (name.includes(keyword) || fullName.includes(keyword)) {
            if (!skillData[keyword]) {
              skillData[keyword] = {
                category,
                evidence: [],
                timestamps: [],
                commitCount: 0,
                complexityScore: 0,
                repositoryCount: 0,
              };
            }

            skillData[keyword].evidence.push(`Repository: ${repo.fullName}`);
            skillData[keyword].timestamps.push(date);
            skillData[keyword].repositoryCount =
              (skillData[keyword].repositoryCount || 0) + 1;

            // Weight repositories higher than individual commits
            skillData[keyword].complexityScore += Math.min(
              20,
              (repo.stars + repo.forks) * 2,
            );
          }
        });
      });

      // Analyze repository language
      const language = repo.language?.toLowerCase();
      if (language && language !== "unknown") {
        if (!skillData[language]) {
          skillData[language] = {
            category: this.getSkillCategory(language),
            evidence: [],
            timestamps: [],
            commitCount: 0,
            complexityScore: 0,
            repositoryCount: 0,
          };
        }

        skillData[language].evidence.push(
          `Primary language repository: ${repo.fullName}`,
        );
        skillData[language].timestamps.push(date);
        skillData[language].repositoryCount =
          (skillData[language].repositoryCount || 0) + 1;
        skillData[language].complexityScore += Math.min(
          30,
          repo.stars + repo.forks,
        );
      }
    });

    return skillData;
  }

  /**
   * Analyze files for skill indicators
   * @param files - Array of git files
   * @returns Skill analysis from files
   */
  private analyzeFilesForSkills(files: GitFile[]): { [key: string]: any } {
    const skillData: { [key: string]: any } = {};

    files.forEach((file) => {
      const content = file.content.toLowerCase();
      const date = new Date(file.lastModified);

      // Analyze file content for framework/library usage
      Object.entries(this.skillKeywords).forEach(([category, keywords]) => {
        keywords.forEach((keyword) => {
          // Count occurrences of skill keywords in file content
          const regex = new RegExp(`\\b${keyword}\\b`, "gi");
          const matches = content.match(regex);
          const count = matches ? matches.length : 0;

          if (count > 0) {
            if (!skillData[keyword]) {
              skillData[keyword] = {
                category,
                evidence: [],
                timestamps: [],
                commitCount: 0,
                complexityScore: 0,
                usageCount: 0,
              };
            }

            skillData[keyword].evidence.push(
              `File usage: ${file.path} (${count} occurrences)`,
            );
            skillData[keyword].timestamps.push(date);
            skillData[keyword].usageCount =
              (skillData[keyword].usageCount || 0) + count;
            skillData[keyword].complexityScore += Math.min(15, count);
          }
        });
      });
    });

    return skillData;
  }

  /**
   * Combine skill data from different sources
   * @param commitSkills - Skills from commits
   * @param repositorySkills - Skills from repositories
   * @param fileSkills - Skills from files
   * @returns Combined skill data
   */
  private combineSkillData(
    commitSkills: { [key: string]: any },
    repositorySkills: { [key: string]: any },
    fileSkills: { [key: string]: any },
  ): { [key: string]: any } {
    const combined: { [key: string]: any } = {};

    // Combine all skill data with weighting
    const allSkills = { ...commitSkills, ...repositorySkills, ...fileSkills };

    Object.entries(allSkills).forEach(([skill, data]) => {
      // Weight different sources differently
      const commitWeight = commitSkills[skill] ? 0.4 : 0;
      const repoWeight = repositorySkills[skill] ? 0.3 : 0;
      const fileWeight = fileSkills[skill] ? 0.3 : 0;
      const totalWeight = commitWeight + repoWeight + fileWeight;

      if (totalWeight > 0) {
        combined[skill] = {
          ...data,
          weight: totalWeight,
          normalizedComplexity: (data.complexityScore || 0) / totalWeight,
        };
      }
    });

    return combined;
  }

  /**
   * Create timeline of skill progression
   * @param skillData - Combined skill data
   * @param commits - Array of commits
   * @returns Timeline of skill progression
   */
  private createSkillTimeline(
    skillData: { [key: string]: any },
    commits: GitCommit[],
  ): SkillTimelineEntry[] {
    const timeline: SkillTimelineEntry[] = [];

    // Group commits by month
    const commitsByMonth: { [key: string]: GitCommit[] } = {};
    commits.forEach((commit) => {
      const monthKey = new Date(commit.date).toISOString().substring(0, 7); // YYYY-MM
      if (!commitsByMonth[monthKey]) {
        commitsByMonth[monthKey] = [];
      }
      commitsByMonth[monthKey].push(commit);
    });

    // Create timeline entries for each month
    Object.keys(commitsByMonth)
      .sort()
      .forEach((monthKey) => {
        const monthCommits = commitsByMonth[monthKey];
        const skillsInMonth: { [key: string]: SkillLevel } = {};

        // Calculate skill levels for this month
        Object.entries(skillData).forEach(([skill, data]) => {
          // Count how many times this skill was used in this month
          const skillCommits = data.timestamps.filter((timestamp: Date) => {
            const commitMonth = timestamp.toISOString().substring(0, 7);
            return commitMonth === monthKey;
          }).length;

          if (skillCommits > 0) {
            // Calculate skill level based on frequency and complexity
            const baseLevel = Math.min(10, skillCommits / 2);
            const complexityFactor = Math.min(
              5,
              (data.normalizedComplexity || 0) / 10,
            );
            const level = Math.min(10, baseLevel + complexityFactor);

            skillsInMonth[skill] = {
              level,
              confidence: Math.min(100, skillCommits * 10),
              evidence: data.evidence.slice(0, 3), // First 3 pieces of evidence
              lastUpdated: monthKey,
            };
          }
        });

        if (Object.keys(skillsInMonth).length > 0) {
          timeline.push({
            date: monthKey,
            skills: skillsInMonth,
            projectCount: monthCommits.length,
            complexityScore: monthCommits.reduce(
              (sum, commit) => sum + commit.linesAdded + commit.linesRemoved,
              0,
            ),
            contributionScore: monthCommits.length * 10, // Simplified contribution score
          });
        }
      });

    return timeline;
  }

  /**
   * Calculate current skill levels
   * @param skillData - Combined skill data
   * @returns Current skill levels
   */
  private calculateCurrentSkillLevels(skillData: { [key: string]: any }): {
    [key: string]: SkillLevel;
  } {
    const currentLevels: { [key: string]: SkillLevel } = {};

    Object.entries(skillData).forEach(([skill, data]) => {
      // Calculate current skill level based on recent activity and complexity
      const baseLevel = Math.min(10, (data.commitCount || 0) / 3);
      const complexityFactor = Math.min(
        5,
        (data.normalizedComplexity || 0) / 20,
      );
      const recencyFactor = this.calculateRecencyFactor(data.timestamps || []);

      const level = Math.min(10, baseLevel + complexityFactor + recencyFactor);
      const confidence = Math.min(
        100,
        ((data.commitCount || 0) +
          (data.repositoryCount || 0) +
          (data.usageCount || 0)) *
          3,
      );

      currentLevels[skill] = {
        level,
        confidence,
        evidence: data.evidence ? data.evidence.slice(0, 5) : [],
        lastUpdated:
          data.timestamps && data.timestamps.length > 0
            ? new Date(
                Math.max(...data.timestamps.map((d: Date) => d.getTime())),
              ).toISOString()
            : new Date().toISOString(),
      };
    });

    return currentLevels;
  }

  /**
   * Calculate recency factor for skill levels
   * @param timestamps - Array of timestamps
   * @returns Recency factor (0-3)
   */
  private calculateRecencyFactor(timestamps: Date[]): number {
    if (timestamps.length === 0) return 0;

    const latest = new Date(Math.max(...timestamps.map((d) => d.getTime())));
    const now = new Date();
    const daysAgo = (now.getTime() - latest.getTime()) / (1000 * 60 * 60 * 24);

    // More recent activity gets higher factor
    if (daysAgo < 30) return 3; // Within last month
    if (daysAgo < 90) return 2; // Within last 3 months
    if (daysAgo < 365) return 1; // Within last year
    return 0; // Older than a year
  }

  /**
   * Calculate growth rates for skills
   * @param timeline - Skill timeline
   * @returns Growth rates for skills
   */
  private calculateGrowthRates(timeline: SkillTimelineEntry[]): {
    [key: string]: number;
  } {
    const growthRates: { [key: string]: number } = {};

    if (timeline.length < 2) return growthRates;

    // Get first and last timeline entries
    const firstEntry = timeline[0];
    const lastEntry = timeline[timeline.length - 1];

    // Calculate time span in months
    const firstDate = new Date(firstEntry.date);
    const lastDate = new Date(lastEntry.date);
    const months =
      (lastDate.getFullYear() - firstDate.getFullYear()) * 12 +
      (lastDate.getMonth() - firstDate.getMonth());

    if (months <= 0) return growthRates;

    // Calculate growth rate for each skill that appears in both entries
    Object.keys(firstEntry.skills).forEach((skill) => {
      if (lastEntry.skills[skill]) {
        const firstLevel = firstEntry.skills[skill].level;
        const lastLevel = lastEntry.skills[skill].level;
        const growth = lastLevel - firstLevel;
        const growthRate = growth / months; // Growth per month

        growthRates[skill] = Math.max(-10, Math.min(10, growthRate)); // Cap between -10 and 10
      }
    });

    return growthRates;
  }

  /**
   * Predict future mastery of skills
   * @param growthRates - Skill growth rates
   * @param currentLevels - Current skill levels
   * @returns Predicted mastery for skills
   */
  private predictMastery(
    growthRates: { [key: string]: number },
    currentLevels: { [key: string]: SkillLevel },
  ): { [key: string]: PredictedMastery } {
    const predictions: { [key: string]: PredictedMastery } = {};

    Object.entries(currentLevels).forEach(([skill, levelData]) => {
      const currentLevel = levelData.level;
      const growthRate = growthRates[skill] || 0;

      // Predict when they'll reach mastery (level 10)
      let predictedLevel = currentLevel;
      let timeToMastery = 0;
      let confidence = levelData.confidence;

      if (growthRate > 0) {
        // Time to reach level 10
        const levelsToMaster = Math.max(0, 10 - currentLevel);
        timeToMastery = levelsToMaster / growthRate; // In months

        // Predicted level in 12 months
        predictedLevel = Math.min(10, currentLevel + growthRate * 12);
      } else if (growthRate < 0) {
        // Declining skill
        predictedLevel = Math.max(1, currentLevel + growthRate * 12);
        timeToMastery = -1; // Not predicted to improve
        confidence = Math.max(10, confidence - 20); // Lower confidence for declining skills
      } else {
        // Stable skill
        predictedLevel = currentLevel;
        timeToMastery = currentLevel < 10 ? (10 - currentLevel) * 12 : 0; // Very long time if not at max
      }

      predictions[skill] = {
        skill,
        predictedLevel: Math.max(1, Math.min(10, predictedLevel)),
        timeToMastery: Math.max(-1, timeToMastery), // -1 means not predicted to improve
        confidence: Math.max(0, Math.min(100, confidence)),
      };
    });

    return predictions;
  }

  /**
   * Categorize skills
   * @param skills - Array of skill names
   * @returns Categorized skills
   */
  private categorizeSkills(skills: string[]): { [key: string]: string[] } {
    const categories: { [key: string]: string[] } = {};

    skills.forEach((skill) => {
      const category = this.getSkillCategory(skill);
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(skill);
    });

    return categories;
  }

  /**
   * Get category for a skill
   * @param skill - Skill name
   * @returns Category name
   */
  private getSkillCategory(skill: string): string {
    const lowerSkill = skill.toLowerCase();

    for (const [category, keywords] of Object.entries(this.skillKeywords)) {
      if (keywords.includes(lowerSkill)) {
        return category;
      }
    }

    // Default categories
    if (
      [
        "javascript",
        "typescript",
        "react",
        "vue",
        "angular",
        "html",
        "css",
      ].includes(lowerSkill)
    ) {
      return "frontend";
    }
    if (
      ["python", "java", "c#", "node", "php", "ruby", "go", "rust"].includes(
        lowerSkill,
      )
    ) {
      return "backend";
    }
    if (
      ["sql", "mysql", "postgresql", "mongodb", "redis"].includes(lowerSkill)
    ) {
      return "database";
    }
    if (
      ["docker", "kubernetes", "aws", "azure", "terraform"].includes(lowerSkill)
    ) {
      return "devops";
    }

    return "other";
  }

  /**
   * Calculate progression metrics
   * @param skillProgression - Skill progression data
   * @returns Progression metrics
   */
  private calculateProgressionMetrics(
    skillProgression: SkillProgression,
  ): ProgressionMetrics {
    const skills = Object.keys(skillProgression.currentLevel);

    if (skills.length === 0) {
      return {
        overallGrowth: 0,
        consistencyScore: 0,
        specializationScore: 0,
        versatilityScore: 0,
        learningVelocity: 0,
      };
    }

    // Calculate average skill level
    const avgLevel =
      skills.reduce(
        (sum, skill) => sum + skillProgression.currentLevel[skill].level,
        0,
      ) / skills.length;

    // Calculate consistency (how evenly distributed skill levels are)
    const levelVariance =
      skills.reduce(
        (sum, skill) =>
          sum +
          Math.pow(skillProgression.currentLevel[skill].level - avgLevel, 2),
        0,
      ) / skills.length;
    const consistencyScore = Math.max(0, 100 - levelVariance * 10);

    // Calculate specialization (high levels in few categories vs spread across many)
    const categories = Object.keys(skillProgression.skillCategories);
    const specializationScore =
      categories.length > 0 ? Math.min(100, (10 - categories.length) * 10) : 0;

    // Calculate versatility (skills across many categories)
    const versatilityScore = Math.min(100, categories.length * 15);

    // Calculate learning velocity (average growth rate)
    const growthRates = Object.values(skillProgression.growthRate);
    const learningVelocity =
      growthRates.length > 0
        ? Math.max(
            0,
            Math.min(
              100,
              (growthRates.reduce((a, b) => a + b, 0) / growthRates.length) *
                20 +
                50,
            ),
          )
        : 50;

    // Calculate overall growth (based on current levels)
    const overallGrowth = Math.min(100, avgLevel * 10);

    return {
      overallGrowth,
      consistencyScore,
      specializationScore,
      versatilityScore,
      learningVelocity,
    };
  }

  /**
   * Calculate confidence score for the analysis
   * @param commits - Array of git commits
   * @param files - Array of git files
   * @param repositories - Array of repositories
   * @returns Confidence score (0-100)
   */
  private calculateConfidenceScore(
    commits: GitCommit[],
    files: GitFile[],
    repositories: Repository[],
  ): number {
    // Base confidence
    let confidence = 70;

    // Adjust based on data volume
    if (commits.length < 20) {
      confidence -= 20; // Lower confidence with fewer commits
    } else if (commits.length < 100) {
      confidence -= 10; // Slightly lower confidence
    }

    if (files.length < 10) {
      confidence -= 15; // Lower confidence with fewer files
    }

    if (repositories.length < 3) {
      confidence -= 10; // Lower confidence with fewer repositories
    }

    // Adjust based on data quality
    const commitsWithMessages = commits.filter(
      (c) => c.message && c.message.trim().length > 5,
    ).length;
    const messageQuality = (commitsWithMessages / commits.length) * 100;
    if (messageQuality < 50) {
      confidence -= 15; // Lower confidence with poor commit messages
    }

    return Math.max(0, Math.min(100, confidence));
  }

  /**
   * Generate analysis summary
   * @param skillProgression - Skill progression data
   * @param progressionMetrics - Progression metrics
   * @returns Analysis summary
   */
  private generateAnalysisSummary(
    skillProgression: SkillProgression,
    progressionMetrics: ProgressionMetrics,
  ): string {
    const skills = Object.keys(skillProgression.currentLevel);
    const categories = Object.keys(skillProgression.skillCategories);

    const topSkills = skills
      .sort(
        (a, b) =>
          skillProgression.currentLevel[b].level -
          skillProgression.currentLevel[a].level,
      )
      .slice(0, 5);

    const fastestGrowing = Object.entries(skillProgression.growthRate)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([skill]) => skill);

    return (
      `Skill progression analysis complete. Analyzed ${skills.length} skills across ${categories.length} categories. ` +
      `Top skills: ${topSkills.join(", ")}. ` +
      `Fastest growing: ${fastestGrowing.join(", ")}. ` +
      `Overall growth: ${progressionMetrics.overallGrowth.toFixed(1)}%. ` +
      `Learning velocity: ${progressionMetrics.learningVelocity.toFixed(1)}%. ` +
      `Specialization: ${progressionMetrics.specializationScore.toFixed(1)}%, ` +
      `Versatility: ${progressionMetrics.versatilityScore.toFixed(1)}%. ` +
      `The candidate shows ${progressionMetrics.overallGrowth >= 70 ? "advanced" : progressionMetrics.overallGrowth >= 40 ? "moderate" : "beginner"} skill levels with ` +
      `${progressionMetrics.learningVelocity >= 70 ? "rapid" : progressionMetrics.learningVelocity >= 40 ? "steady" : "slow"} learning velocity.`
    );
  }

  /**
   * Validate skill progression results
   * @param results - Skill progression results
   * @returns Boolean indicating if results are valid
   */
  public validateResults(results: SkillProgressionResult): boolean {
    try {
      // Validate confidence score
      if (results.confidenceScore < 0 || results.confidenceScore > 100) {
        return false;
      }

      // Validate skill progression structure
      if (typeof results.skillProgression !== "object") {
        return false;
      }

      // Validate progression metrics structure
      if (typeof results.progressionMetrics !== "object") {
        return false;
      }

      // Validate summary
      if (typeof results.analysisSummary !== "string") {
        return false;
      }

      return true;
    } catch (error) {
      logger.error("Failed to validate skill progression results", {
        error: error.message,
      });
      return false;
    }
  }
}

export default SkillTracker;
