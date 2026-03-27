import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "ai-pattern-detector" });

interface FileContent {
  path: string;
  content: string;
  language: string;
  size: number;
}

interface AIPatternDetectionResult {
  authenticityScore: number;
  analysisSummary: string;
  aiPatternsDetected: Array<{
    file: string;
    line: number;
    pattern: string;
    confidence: number;
    description: string;
  }>;
  confidenceScore: number;
}

export class AIPatternDetector {
  /**
   * Detect AI-generated code patterns
   * @param files - Array of file content objects
   * @returns Analysis result with AI pattern detection metrics
   */
  static async detectAIPatterns(
    files: FileContent[],
  ): Promise<AIPatternDetectionResult> {
    try {
      logger.info("Detecting AI-generated code patterns", {
        fileCount: files.length,
      });

      const aiPatterns: AIPatternDetectionResult["aiPatternsDetected"] = [];
      let totalConfidence = 0;
      let patternCount = 0;

      // Process each file
      for (const file of files) {
        const lines = file.content.split("\n");

        // Analyze each line for AI patterns
        lines.forEach((line, index) => {
          const lineNumber = index + 1;
          const lowerLine = line.toLowerCase().trim();

          // Look for AI-generated code patterns
          if (this.isAICommentPattern(line)) {
            const pattern = {
              file: file.path,
              line: lineNumber,
              pattern: "AI Comment Pattern",
              confidence: 0.8,
              description: "Comment pattern typical of AI-generated code",
            };
            aiPatterns.push(pattern);
            totalConfidence += pattern.confidence;
            patternCount++;
          } else if (this.isOverlyOptimizedPattern(line)) {
            const pattern = {
              file: file.path,
              line: lineNumber,
              pattern: "Overly Optimized Code",
              confidence: 0.7,
              description:
                "Code that appears overly optimized in an unnatural way",
            };
            aiPatterns.push(pattern);
            totalConfidence += pattern.confidence;
            patternCount++;
          } else if (this.isUnnaturallyConsistentPattern(line)) {
            const pattern = {
              file: file.path,
              line: lineNumber,
              pattern: "Unnaturally Consistent Style",
              confidence: 0.6,
              description:
                "Code style that is unnaturally consistent across different parts",
            };
            aiPatterns.push(pattern);
            totalConfidence += pattern.confidence;
            patternCount++;
          } else if (this.isExcessiveDocumentationPattern(line)) {
            const pattern = {
              file: file.path,
              line: lineNumber,
              pattern: "Excessive Documentation",
              confidence: 0.5,
              description:
                "Overly detailed comments that might indicate AI-generated code",
            };
            aiPatterns.push(pattern);
            totalConfidence += pattern.confidence;
            patternCount++;
          }
        });
      }

      // Calculate authenticity score (0-100, higher is more authentic)
      const averageConfidence =
        patternCount > 0 ? totalConfidence / patternCount : 0;
      const aiPatternScore = Math.min(100, averageConfidence * 100);
      const authenticityScore = 100 - aiPatternScore;

      const analysisSummary = `AI pattern detection completed. Found ${patternCount} potential AI-generated patterns.`;

      const result: AIPatternDetectionResult = {
        authenticityScore,
        analysisSummary,
        aiPatternsDetected: aiPatterns,
        confidenceScore: averageConfidence,
      };

      logger.info("AI pattern detection completed", {
        authenticityScore,
        patternCount,
      });

      return result;
    } catch (error) {
      logger.error("Failed to detect AI patterns", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }

  /**
   * Check if a line matches AI comment patterns
   * @param line - Line of code to check
   * @returns True if matches AI comment pattern
   */
  private static isAICommentPattern(line: string): boolean {
    const aiComments = [
      "this function",
      "this code",
      "the purpose of this",
      "in this implementation",
      "as we can see",
      "it is important to note",
      "please note that",
      "in order to",
      "the following code",
      "as mentioned above",
    ];

    const lowerLine = line.toLowerCase();
    return (
      aiComments.some((comment) => lowerLine.includes(comment)) &&
      (lowerLine.includes("//") ||
        lowerLine.includes("/*") ||
        lowerLine.includes("#"))
    );
  }

  /**
   * Check if a line shows overly optimized patterns
   * @param line - Line of code to check
   * @returns True if shows overly optimized patterns
   */
  private static isOverlyOptimizedPattern(line: string): boolean {
    // Look for patterns that might indicate overly optimized code
    const optimizedPatterns = [
      /\b(for|while)\s*\(.*;.*;.*\).*{.*}/, // Complex for loops on one line
      /.*=\s*\w+\([^)]*\)\s*\?\s*\w+\([^)]*\)\s*:\s*\w+\([^)]*\)/, // Complex ternary operators
      /.*\([^)]*\)\s*&&\s*\w+\([^)]*\)\s*\|\|\s*\w+\([^)]*\)/, // Complex logical expressions
    ];

    return optimizedPatterns.some((pattern) => pattern.test(line));
  }

  /**
   * Check if a line shows unnaturally consistent patterns
   * @param line - Line of code to check
   * @returns True if shows unnaturally consistent patterns
   */
  private static isUnnaturallyConsistentPattern(line: string): boolean {
    // Look for unnaturally consistent formatting
    const consistentFormatting = [
      /^\s{4}/, // Always 4 spaces for indentation
      /;\s*$/, // Always semicolon at end with no trailing spaces
      /^\s*const\s+[a-z][a-zA-Z0-9]*\s*=/, // Always const with camelCase variable names
    ];

    return consistentFormatting.some((pattern) => pattern.test(line));
  }

  /**
   * Check if a line shows excessive documentation patterns
   * @param line - Line of code to check
   * @returns True if shows excessive documentation patterns
   */
  private static isExcessiveDocumentationPattern(line: string): boolean {
    const docComments = [
      "this function takes",
      "this method is used to",
      "the purpose of this code",
      "this implementation ensures",
      "it is worth noting that",
      "as per the requirements",
      "according to the specification",
    ];

    const lowerLine = line.toLowerCase();
    return (
      docComments.some((comment) => lowerLine.includes(comment)) &&
      (lowerLine.includes("//") ||
        lowerLine.includes("/*") ||
        lowerLine.includes("#"))
    );
  }
}
