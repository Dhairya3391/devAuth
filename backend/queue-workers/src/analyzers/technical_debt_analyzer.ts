import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "technical-debt-analyzer" });

interface FileContent {
  path: string;
  content: string;
  language: string;
  size: number;
}

interface TechnicalDebtResult {
  technicalDebtScore: number;
  analysisSummary: string;
  debtItems: Array<{
    file: string;
    line: number;
    issue: string;
    severity: "critical" | "high" | "medium" | "low";
    description: string;
  }>;
  complexityMetrics: {
    cyclomaticComplexity: number;
    cognitiveComplexity: number;
    linesOfCode: number;
    functions: number;
    classes: number;
    averageFunctionLength: number;
  };
  maintainabilityIndex: number;
}

export class TechnicalDebtAnalyzer {
  /**
   * Analyze technical debt in code files
   * @param files - Array of file content objects
   * @returns Analysis result with technical debt metrics
   */
  static async analyzeTechnicalDebt(
    files: FileContent[],
  ): Promise<TechnicalDebtResult> {
    try {
      logger.info("Analyzing technical debt", { fileCount: files.length });

      // Initialize metrics
      let totalLinesOfCode = 0;
      let totalFunctions = 0;
      let totalClasses = 0;
      let totalFunctionLength = 0;
      const debtItems: TechnicalDebtResult["debtItems"] = [];

      // Process each file
      for (const file of files) {
        const lines = file.content.split("\n");
        totalLinesOfCode += lines.length;

        // Count functions and classes
        const functionMatches =
          file.content.match(/\b(function|def|const|let|var)\s+\w+\s*\(/g) ||
          [];
        const classMatches = file.content.match(/\bclass\s+\w+/g) || [];

        totalFunctions += functionMatches.length;
        totalClasses += classMatches.length;

        // Add function lengths for average calculation
        if (functionMatches.length > 0) {
          totalFunctionLength += lines.length / functionMatches.length;
        }

        // Identify potential technical debt items
        lines.forEach((line, index) => {
          const lineNumber = index + 1;

          // Look for potential debt issues
          if (line.includes("TODO") || line.includes("FIXME")) {
            debtItems.push({
              file: file.path,
              line: lineNumber,
              issue: line.trim(),
              severity: "medium",
              description: "Pending implementation or known issue",
            });
          } else if (line.includes("HACK") || line.includes("XXX")) {
            debtItems.push({
              file: file.path,
              line: lineNumber,
              issue: line.trim(),
              severity: "high",
              description: "Temporary workaround",
            });
          } else if (line.includes("BUG")) {
            debtItems.push({
              file: file.path,
              line: lineNumber,
              issue: line.trim(),
              severity: "critical",
              description: "Known bug",
            });
          } else if (line.length > 120) {
            debtItems.push({
              file: file.path,
              line: lineNumber,
              issue: "Long line",
              severity: "low",
              description: "Line exceeds recommended length of 120 characters",
            });
          }
        });
      }

      // Calculate complexity metrics
      const averageFunctionLength =
        totalFunctions > 0 ? totalFunctionLength / totalFunctions : 0;
      const cyclomaticComplexity = Math.min(100, debtItems.length * 2);
      const cognitiveComplexity = Math.min(100, debtItems.length);

      // Calculate maintainability index
      const maintainabilityIndex = Math.max(
        0,
        Math.min(
          100,
          171 -
            5.2 * Math.log(totalLinesOfCode || 1) -
            0.23 * cyclomaticComplexity -
            16.2 * Math.log(1 || 1),
        ),
      );

      // Calculate technical debt score (0-100, lower is better)
      const debtItemScore = Math.min(
        100,
        (debtItems.length / Math.max(1, totalLinesOfCode / 100)) * 100,
      );
      const complexityScore = Math.min(100, (cyclomaticComplexity / 10) * 10);
      const maintainabilityScore = 100 - maintainabilityIndex;

      const technicalDebtScore = Math.min(
        100,
        Math.max(
          0,
          debtItemScore * 0.5 +
            complexityScore * 0.3 +
            maintainabilityScore * 0.2,
        ),
      );

      const analysisSummary = `Technical debt analysis completed. Found ${debtItems.length} potential debt items.`;

      const result: TechnicalDebtResult = {
        technicalDebtScore,
        analysisSummary,
        debtItems,
        complexityMetrics: {
          cyclomaticComplexity,
          cognitiveComplexity,
          linesOfCode: totalLinesOfCode,
          functions: totalFunctions,
          classes: totalClasses,
          averageFunctionLength,
        },
        maintainabilityIndex,
      };

      logger.info("Technical debt analysis completed", {
        technicalDebtScore,
        debtItemCount: debtItems.length,
      });

      return result;
    } catch (error) {
      logger.error("Failed to analyze technical debt", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }
}
