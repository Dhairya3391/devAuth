import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "technical-debt-analyzer" });

export interface TechnicalDebtResult {
  technicalDebtScore: number;
  debtItems: DebtItem[];
  complexityMetrics: ComplexityMetrics;
  maintainabilityIndex: number;
  confidenceScore: number;
  analysisSummary: string;
}

export interface DebtItem {
  id: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  file: string;
  line?: number;
  description: string;
  suggestion: string;
  complexityImpact: number;
}

export interface ComplexityMetrics {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  linesOfCode: number;
  functions: number;
  classes: number;
  averageFunctionLength: number;
  deeplyNestedBlocks: number;
}

export interface CodeFile {
  path: string;
  content: string;
  language: string;
  size: number;
}

export class TechnicalDebtAnalyzer {
  constructor() {}

  /**
   * Analyze technical debt in code files
   * @param files - Array of code files to analyze
   * @returns Technical debt analysis results
   */
  public async analyzeTechnicalDebt(
    files: CodeFile[],
  ): Promise<TechnicalDebtResult> {
    try {
      logger.info("Analyzing technical debt in code files", {
        fileCount: files.length,
      });

      // Calculate complexity metrics
      const complexityMetrics = this.calculateComplexityMetrics(files);

      // Detect debt items
      const debtItems = await this.detectDebtItems(files);

      // Calculate technical debt score
      const technicalDebtScore = this.calculateTechnicalDebtScore(
        complexityMetrics,
        debtItems,
      );

      // Calculate maintainability index
      const maintainabilityIndex = this.calculateMaintainabilityIndex(
        complexityMetrics,
        debtItems,
      );

      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(files, debtItems);

      // Generate summary
      const analysisSummary = this.generateAnalysisSummary(
        complexityMetrics,
        debtItems,
        technicalDebtScore,
      );

      logger.info("Technical debt analysis completed successfully", {
        technicalDebtScore,
        debtItemCount: debtItems.length,
        maintainabilityIndex,
      });

      return {
        technicalDebtScore,
        debtItems,
        complexityMetrics,
        maintainabilityIndex,
        confidenceScore,
        analysisSummary,
      };
    } catch (error) {
      logger.error("Failed to analyze technical debt", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Calculate complexity metrics from code files
   * @param files - Array of code files
   * @returns Complexity metrics
   */
  private calculateComplexityMetrics(files: CodeFile[]): ComplexityMetrics {
    let totalCyclomaticComplexity = 0;
    let totalCognitiveComplexity = 0;
    let totalLinesOfCode = 0;
    let totalFunctions = 0;
    let totalClasses = 0;
    let totalFunctionLength = 0;
    let deeplyNestedBlocks = 0;

    files.forEach((file) => {
      const metrics = this.analyzeFileComplexity(file);
      totalCyclomaticComplexity += metrics.cyclomaticComplexity;
      totalCognitiveComplexity += metrics.cognitiveComplexity;
      totalLinesOfCode += metrics.linesOfCode;
      totalFunctions += metrics.functions;
      totalClasses += metrics.classes;
      totalFunctionLength += metrics.totalFunctionLength;
      deeplyNestedBlocks += metrics.deeplyNestedBlocks;
    });

    const averageFunctionLength =
      totalFunctions > 0 ? totalFunctionLength / totalFunctions : 0;

    return {
      cyclomaticComplexity: totalCyclomaticComplexity,
      cognitiveComplexity: totalCognitiveComplexity,
      linesOfCode: totalLinesOfCode,
      functions: totalFunctions,
      classes: totalClasses,
      averageFunctionLength,
      deeplyNestedBlocks,
    };
  }

  /**
   * Analyze complexity metrics for a single file
   * @param file - Code file to analyze
   * @returns File complexity metrics
   */
  private analyzeFileComplexity(file: CodeFile): any {
    const lines = file.content.split("\n");
    let cyclomaticComplexity = 1; // Base complexity
    let cognitiveComplexity = 0;
    let functions = 0;
    let classes = 0;
    let totalFunctionLength = 0;
    let deeplyNestedBlocks = 0;

    lines.forEach((line, index) => {
      // Cyclomatic complexity increments
      if (/\b(if|for|while|case|catch|&&|\|\|)\b/.test(line)) {
        cyclomaticComplexity++;
      }

      // Function detection
      if (
        /\bfunction\s+\w+\s*\(|\w+\s*=\s*function\s*\(|\w+\s*\(.*\)\s*=>/.test(
          line,
        )
      ) {
        functions++;
        // Find function end to calculate length
        let functionLines = 1;
        let braceCount = 0;
        for (let i = index; i < lines.length; i++) {
          const currentLine = lines[i];
          if (currentLine.includes("{")) braceCount++;
          if (currentLine.includes("}")) braceCount--;
          functionLines++;
          if (braceCount === 0 && currentLine.includes("}")) break;
        }
        totalFunctionLength += functionLines;
      }

      // Class detection
      if (/\bclass\s+\w+/.test(line)) {
        classes++;
      }

      // Deep nesting detection (> 3 levels)
      const indentLevel = line.search(/\S|$/);
      if (indentLevel >= 12) {
        // 3 levels of 4-space indentation
        deeplyNestedBlocks++;
      }

      // Cognitive complexity (simplified)
      if (/\b(if|for|while|switch|catch|&&|\|\||\?|:)\b/.test(line)) {
        cognitiveComplexity++;
      }

      // Nested conditions increase cognitive complexity more
      const nestingKeywords = (
        line.match(/\b(if|for|while|switch|catch)\b/g) || []
      ).length;
      if (nestingKeywords > 1) {
        cognitiveComplexity += nestingKeywords - 1;
      }
    });

    return {
      cyclomaticComplexity,
      cognitiveComplexity,
      linesOfCode: lines.length,
      functions,
      classes,
      totalFunctionLength,
      deeplyNestedBlocks,
    };
  }

  /**
   * Detect technical debt items in code files
   * @param files - Array of code files
   * @returns Array of debt items
   */
  private async detectDebtItems(files: CodeFile[]): Promise<DebtItem[]> {
    const debtItems: DebtItem[] = [];

    files.forEach((file) => {
      // Detect code smells
      const smells = this.detectCodeSmells(file);
      debtItems.push(...smells);

      // Detect anti-patterns
      const antiPatterns = this.detectAntiPatterns(file);
      debtItems.push(...antiPatterns);

      // Detect duplication
      const duplications = this.detectCodeDuplication(file);
      debtItems.push(...duplications);
    });

    return debtItems;
  }

  /**
   * Detect code smells in a file
   * @param file - Code file to analyze
   * @returns Array of debt items for code smells
   */
  private detectCodeSmells(file: CodeFile): DebtItem[] {
    const debtItems: DebtItem[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, lineNumber) => {
      // Long method detection
      if (line.length > 120) {
        debtItems.push({
          id: `long_line_${file.path}_${lineNumber}`,
          type: "long_line",
          severity: "low",
          file: file.path,
          line: lineNumber + 1,
          description: "Line exceeds 120 characters",
          suggestion: "Break line into multiple lines for better readability",
          complexityImpact: 1,
        });
      }

      // Large class detection (simplified)
      if (lineNumber > 500 && line.trim().startsWith("class ")) {
        debtItems.push({
          id: `large_class_${file.path}`,
          type: "large_class",
          severity: "medium",
          file: file.path,
          description: "Class may be too large",
          suggestion:
            "Consider breaking class into smaller, more focused classes",
          complexityImpact: 5,
        });
      }

      // God object detection
      const methodCount = (file.content.match(/\bfunction\s+\w+\s*\(/g) || [])
        .length;
      if (methodCount > 20) {
        debtItems.push({
          id: `god_object_${file.path}`,
          type: "god_object",
          severity: "high",
          file: file.path,
          description:
            "Class may be a god object with too many responsibilities",
          suggestion:
            "Split class into multiple smaller classes with single responsibilities",
          complexityImpact: 10,
        });
      }
    });

    return debtItems;
  }

  /**
   * Detect anti-patterns in a file
   * @param file - Code file to analyze
   * @returns Array of debt items for anti-patterns
   */
  private detectAntiPatterns(file: CodeFile): DebtItem[] {
    const debtItems: DebtItem[] = [];
    const lines = file.content.split("\n");

    // Magic number detection
    const magicNumbers = file.content.match(/\b\d{2,}\b/g) || [];
    magicNumbers.forEach((number, index) => {
      if (
        ![
          "0",
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9",
          "10",
          "100",
          "1000",
        ].includes(number)
      ) {
        // Find line number for this number
        const pattern = new RegExp(`\\b${number}\\b`);
        const lineIndex = lines.findIndex((line) => pattern.test(line));
        if (lineIndex !== -1) {
          debtItems.push({
            id: `magic_number_${file.path}_${index}`,
            type: "magic_number",
            severity: "low",
            file: file.path,
            line: lineIndex + 1,
            description: `Magic number ${number} found without explanation`,
            suggestion:
              "Extract magic number to a named constant with descriptive name",
            complexityImpact: 1,
          });
        }
      }
    });

    // Commented out code detection
    const commentedCode =
      file.content.match(/\/\*[\s\S]*?\*\/|\/\/.*$/gm) || [];
    commentedCode.forEach((comment, index) => {
      if (
        comment.includes("function ") ||
        comment.includes("var ") ||
        comment.includes("let ") ||
        comment.includes("const ")
      ) {
        const lineIndex = lines.findIndex((line) =>
          line.includes(comment.substring(0, Math.min(20, comment.length))),
        );
        debtItems.push({
          id: `commented_code_${file.path}_${index}`,
          type: "commented_code",
          severity: "low",
          file: file.path,
          line: lineIndex + 1,
          description: "Commented out code found",
          suggestion: "Remove commented out code or explain why it is kept",
          complexityImpact: 1,
        });
      }
    });

    return debtItems;
  }

  /**
   * Detect code duplication in a file
   * @param file - Code file to analyze
   * @returns Array of debt items for code duplication
   */
  private detectCodeDuplication(file: CodeFile): DebtItem[] {
    const debtItems: DebtItem[] = [];
    const lines = file.content.split("\n");

    // Simple duplication detection
    for (let i = 0; i < lines.length - 5; i++) {
      const block = lines
        .slice(i, i + 5)
        .join("\n")
        .trim();
      if (block.length > 50) {
        // Only check substantial blocks
        const occurrences = this.countOccurrences(file.content, block);
        if (occurrences > 1) {
          debtItems.push({
            id: `duplication_${file.path}_${i}`,
            type: "code_duplication",
            severity:
              occurrences > 3 ? "high" : occurrences > 2 ? "medium" : "low",
            file: file.path,
            line: i + 1,
            description: `Code block duplicated ${occurrences} times`,
            suggestion:
              "Extract duplicated code into a reusable function or module",
            complexityImpact: occurrences * 2,
          });
        }
      }
    }

    return debtItems;
  }

  /**
   * Count occurrences of a pattern in text
   * @param text - Text to search in
   * @param pattern - Pattern to search for
   * @returns Number of occurrences
   */
  private countOccurrences(text: string, pattern: string): number {
    if (!pattern) return 0;
    return (
      text.match(
        new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
      ) || []
    ).length;
  }

  /**
   * Calculate technical debt score based on metrics and debt items
   * @param complexityMetrics - Complexity metrics
   * @param debtItems - Array of debt items
   * @returns Technical debt score (0-100, where higher means more debt)
   */
  private calculateTechnicalDebtScore(
    complexityMetrics: ComplexityMetrics,
    debtItems: DebtItem[],
  ): number {
    // Base score from complexity
    let score = 0;

    // Cyclomatic complexity impact (0-30 points)
    score += Math.min(30, complexityMetrics.cyclomaticComplexity / 10);

    // Cognitive complexity impact (0-20 points)
    score += Math.min(20, complexityMetrics.cognitiveComplexity / 5);

    // Deep nesting impact (0-15 points)
    score += Math.min(15, complexityMetrics.deeplyNestedBlocks * 2);

    // Long functions impact (0-15 points)
    score += Math.min(15, complexityMetrics.averageFunctionLength / 10);

    // Debt items impact (0-20 points)
    const debtSeverityWeights = {
      low: 1,
      medium: 3,
      high: 7,
      critical: 15,
    };

    const debtScore = debtItems.reduce((total, item) => {
      return total + (debtSeverityWeights[item.severity] || 1);
    }, 0);

    score += Math.min(20, debtScore / 5);

    // Normalize to 0-100 scale
    return Math.min(100, Math.max(0, score));
  }

  /**
   * Calculate maintainability index
   * @param complexityMetrics - Complexity metrics
   * @param debtItems - Array of debt items
   * @returns Maintainability index (0-100, where higher means more maintainable)
   */
  private calculateMaintainabilityIndex(
    complexityMetrics: ComplexityMetrics,
    debtItems: DebtItem[],
  ): number {
    // Start with perfect score
    let index = 100;

    // Subtract complexity impact
    index -= complexityMetrics.cyclomaticComplexity / 20;
    index -= complexityMetrics.cognitiveComplexity / 15;
    index -= complexityMetrics.deeplyNestedBlocks;
    index -= complexityMetrics.averageFunctionLength / 20;

    // Subtract debt impact
    const debtPoints = debtItems.reduce((total, item) => {
      const weights = { low: 0.5, medium: 2, high: 5, critical: 10 };
      return total + (weights[item.severity] || 1);
    }, 0);

    index -= debtPoints;

    // Ensure index is between 0 and 100
    return Math.max(0, Math.min(100, index));
  }

  /**
   * Calculate confidence score for the analysis
   * @param files - Array of code files
   * @param debtItems - Array of debt items
   * @returns Confidence score (0-100)
   */
  private calculateConfidenceScore(
    files: CodeFile[],
    debtItems: DebtItem[],
  ): number {
    // Base confidence
    let confidence = 80;

    // Adjust based on file count
    if (files.length < 5) {
      confidence -= 10; // Lower confidence with fewer files
    }

    // Adjust based on code coverage
    const totalLines = files.reduce(
      (total, file) => total + file.content.split("\n").length,
      0,
    );
    if (totalLines < 1000) {
      confidence -= 15; // Lower confidence with less code
    }

    // Adjust based on debt item quality
    if (debtItems.length === 0) {
      confidence -= 10; // Lower confidence if no issues found (might be incomplete analysis)
    }

    return Math.max(0, Math.min(100, confidence));
  }

  /**
   * Generate analysis summary
   * @param complexityMetrics - Complexity metrics
   * @param debtItems - Array of debt items
   * @param technicalDebtScore - Technical debt score
   * @returns Analysis summary
   */
  private generateAnalysisSummary(
    complexityMetrics: ComplexityMetrics,
    debtItems: DebtItem[],
    technicalDebtScore: number,
  ): string {
    const severityCounts = {
      critical: debtItems.filter((item) => item.severity === "critical").length,
      high: debtItems.filter((item) => item.severity === "high").length,
      medium: debtItems.filter((item) => item.severity === "medium").length,
      low: debtItems.filter((item) => item.severity === "low").length,
    };

    const totalIssues = debtItems.length;
    const maintainability = this.calculateMaintainabilityIndex(
      complexityMetrics,
      debtItems,
    );

    return (
      `Technical debt analysis complete. Found ${totalIssues} issues across ${Object.keys(severityCounts).filter((k) => severityCounts[k as keyof typeof severityCounts] > 0).length} severity levels. ` +
      `Complexity metrics show cyclomatic complexity of ${complexityMetrics.cyclomaticComplexity} and cognitive complexity of ${complexityMetrics.cognitiveComplexity}. ` +
      `Overall maintainability index is ${maintainability.toFixed(1)}/100. ` +
      `The codebase ${technicalDebtScore > 70 ? "has significant" : technicalDebtScore > 40 ? "has moderate" : "has low"} technical debt.`
    );
  }

  /**
   * Validate technical debt analysis results
   * @param results - Technical debt analysis results
   * @returns Boolean indicating if results are valid
   */
  public validateResults(results: TechnicalDebtResult): boolean {
    try {
      // Validate technical debt score
      if (results.technicalDebtScore < 0 || results.technicalDebtScore > 100) {
        return false;
      }

      // Validate maintainability index
      if (
        results.maintainabilityIndex < 0 ||
        results.maintainabilityIndex > 100
      ) {
        return false;
      }

      // Validate confidence score
      if (results.confidenceScore < 0 || results.confidenceScore > 100) {
        return false;
      }

      // Validate debt items
      if (!Array.isArray(results.debtItems)) {
        return false;
      }

      // Validate complexity metrics structure
      if (typeof results.complexityMetrics !== "object") {
        return false;
      }

      // Validate summary
      if (typeof results.analysisSummary !== "string") {
        return false;
      }

      return true;
    } catch (error) {
      logger.error("Failed to validate technical debt analysis results", {
        error: error.message,
      });
      return false;
    }
  }
}

export default TechnicalDebtAnalyzer;
