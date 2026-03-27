import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "skill-tracker" });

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

interface FileContent {
  path: string;
  content: string;
  language: string;
  lastModified: string;
}

interface Repository {
  id: string;
  name: string;
  fullName: string;
  language: string;
}

interface SkillProgression {
  [skill: string]: {
    level: number; // 1-10 scale
    experiencePoints: number;
    lastUpdated: string;
  };
}

interface SkillResult {
  skillScore: number;
  analysisSummary: string;
  skillProgression: SkillProgression;
  currentSkills: string[];
  predictedMastery: string[];
}

export class SkillTracker {
  /**
   * Analyze skill progression based on commits, files, and repositories
   * @param commits - Array of commit objects
   * @param files - Array of file content objects
   * @param repositories - Array of repository objects
   * @returns Analysis result with skill progression metrics
   */
  static async analyzeSkillProgression(
    commits: Commit[],
    files: FileContent[],
    repositories: Repository[],
  ): Promise<SkillResult> {
    try {
      logger.info("Analyzing skill progression", {
        commitCount: commits.length,
        fileCount: files.length,
        repositoryCount: repositories.length,
      });

      // Initialize skill progression tracking
      const skillProgression: SkillProgression = {};
      const languageExperience: Record<string, number> = {};

      // Analyze repositories for language skills
      repositories.forEach((repo) => {
        if (repo.language) {
          languageExperience[repo.language] =
            (languageExperience[repo.language] || 0) + 50;
        }
      });

      // Analyze files for language and framework skills
      files.forEach((file) => {
        const language = this.extractLanguageFromFile(file);
        if (language) {
          languageExperience[language] =
            (languageExperience[language] || 0) + 10;
        }

        // Look for framework/library patterns
        const frameworks = this.extractFrameworksFromFile(file);
        frameworks.forEach((framework) => {
          languageExperience[framework] =
            (languageExperience[framework] || 0) + 5;
        });
      });

      // Analyze commits for activity and contribution patterns
      commits.forEach((commit) => {
        // Award experience points for commit activity
        languageExperience["Git"] = (languageExperience["Git"] || 0) + 1;

        // Look for specific commit message patterns
        const lowerMessage = commit.message.toLowerCase();
        if (lowerMessage.includes("test") || lowerMessage.includes("spec")) {
          languageExperience["Testing"] =
            (languageExperience["Testing"] || 0) + 2;
        }
        if (lowerMessage.includes("fix") || lowerMessage.includes("bug")) {
          languageExperience["Debugging"] =
            (languageExperience["Debugging"] || 0) + 2;
        }
        if (lowerMessage.includes("refactor")) {
          languageExperience["Refactoring"] =
            (languageExperience["Refactoring"] || 0) + 2;
        }
        if (
          lowerMessage.includes("optimize") ||
          lowerMessage.includes("performance")
        ) {
          languageExperience["Performance Optimization"] =
            (languageExperience["Performance Optimization"] || 0) + 2;
        }
      });

      // Convert experience points to skill levels
      Object.entries(languageExperience).forEach(([skill, experience]) => {
        const level = this.calculateSkillLevel(experience);
        skillProgression[skill] = {
          level,
          experiencePoints: experience,
          lastUpdated: new Date().toISOString(),
        };
      });

      // Get current skills (skills with level >= 3)
      const currentSkills = Object.entries(skillProgression)
        .filter(([, skillData]) => skillData.level >= 3)
        .map(([skill]) => skill);

      // Get predicted mastery skills (skills with level >= 7)
      const predictedMastery = Object.entries(skillProgression)
        .filter(([, skillData]) => skillData.level >= 7)
        .map(([skill]) => skill);

      // Calculate overall skill score
      const totalSkills = Object.keys(skillProgression).length;
      const totalLevels = Object.values(skillProgression).reduce(
        (sum, skill) => sum + skill.level,
        0,
      );
      const skillScore =
        totalSkills > 0 ? (totalLevels / (totalSkills * 10)) * 100 : 0;

      const analysisSummary = `Skill tracking completed. Tracked ${totalSkills} skills with average level ${totalLevels / Math.max(1, totalSkills)}.`;

      const result: SkillResult = {
        skillScore,
        analysisSummary,
        skillProgression,
        currentSkills,
        predictedMastery,
      };

      logger.info("Skill tracking completed", {
        skillScore,
        totalSkills,
      });

      return result;
    } catch (error) {
      logger.error("Failed to analyze skill progression", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }

  /**
   * Extract programming language from file
   * @param file - File content object
   * @returns Language name or null
   */
  private static extractLanguageFromFile(file: FileContent): string | null {
    const extensionMap: Record<string, string> = {
      ".js": "JavaScript",
      ".ts": "TypeScript",
      ".jsx": "React",
      ".tsx": "React",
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
    };

    const extension = "." + file.path.split(".").pop()?.toLowerCase();
    return extensionMap[extension] || file.language || null;
  }

  /**
   * Extract frameworks/libraries from file content
   * @param file - File content object
   * @returns Array of framework/library names
   */
  private static extractFrameworksFromFile(file: FileContent): string[] {
    const frameworks: string[] = [];
    const lowerContent = file.content.toLowerCase();

    // Common framework patterns
    const frameworkPatterns: Record<string, RegExp> = {
      React: /import\s+React|from\s+['"]react['"]|ReactDOM/,
      Vue: /import\s+Vue|from\s+['"]vue['"]/,
      Angular: /@angular\/|ng-/,
      Express: /express\(|from\s+['"]express['"]/,
      Django: /from\s+django\./,
      Flask: /from\s+flask\s+import/,
      Spring: /@SpringBootApplication|springframework/,
      "Node.js": /require\(['"]http['"]\)|import\s+http/,
      jQuery: /\$\(document\)|jQuery\(/,
      Bootstrap: /bootstrap\.css|bootstrap\.js|class\s*=\s*['"][^'"]*bootstrap/,
    };

    Object.entries(frameworkPatterns).forEach(([framework, pattern]) => {
      if (pattern.test(file.content)) {
        frameworks.push(framework);
      }
    });

    return frameworks;
  }

  /**
   * Calculate skill level from experience points
   * @param experiencePoints - Experience points
   * @returns Skill level (1-10)
   */
  private static calculateSkillLevel(experiencePoints: number): number {
    // Simple logarithmic scale for skill level
    const level = Math.min(
      10,
      Math.max(1, Math.floor(Math.log10(experiencePoints + 1) * 3)),
    );
    return level;
  }
}
