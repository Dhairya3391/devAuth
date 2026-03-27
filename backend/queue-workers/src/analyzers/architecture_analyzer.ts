import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "architecture-analyzer" });

interface FileContent {
  path: string;
  content: string;
  language: string;
  size: number;
}

interface DependencyGraph {
  nodes: Array<{
    id: string;
    type: string;
    name: string;
    file: string;
  }>;
  edges: Array<{
    source: string;
    target: string;
    type: string;
    weight: number;
  }>;
}

interface ArchitecturePattern {
  name: string;
  description: string;
  files: string[];
  adherence: number; // 0-1 scale
}

interface DesignPrinciple {
  name: string;
  description: string;
  violations: string[];
  adherence: number; // 0-1 scale
}

interface ArchitecturalDebt {
  pattern: string;
  file: string;
  line: number;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  remediation: string;
}

interface ArchitectureResult {
  architectureScore: number;
  analysisSummary: string;
  architecturePatterns: ArchitecturePattern[];
  designPrinciples: DesignPrinciple[];
  architecturalDebt: ArchitecturalDebt[];
  confidenceScore: number;
}

export class ArchitectureAnalyzer {
  /**
   * Analyze code architecture patterns and design principles
   * @param files - Array of file content objects
   * @param dependencyGraph - Dependency graph of the codebase
   * @returns Analysis result with architecture metrics
   */
  static async analyzeArchitecture(
    files: FileContent[],
    dependencyGraph: DependencyGraph,
  ): Promise<ArchitectureResult> {
    try {
      logger.info("Analyzing code architecture", {
        fileCount: files.length,
        nodeCount: dependencyGraph.nodes.length,
        edgeCount: dependencyGraph.edges.length,
      });

      // Identify architecture patterns
      const architecturePatterns = this.identifyArchitecturePatterns(
        files,
        dependencyGraph,
      );

      // Evaluate design principles
      const designPrinciples = this.evaluateDesignPrinciples(
        files,
        dependencyGraph,
      );

      // Detect architectural debt
      const architecturalDebt = this.detectArchitecturalDebt(
        files,
        dependencyGraph,
      );

      // Calculate architecture score (0-100, higher is better)
      const architectureScore = this.calculateArchitectureScore(
        architecturePatterns,
        designPrinciples,
        architecturalDebt,
      );

      const analysisSummary = `Architecture analysis completed. Found ${architecturePatterns.length} patterns, ${designPrinciples.length} design principles, and ${architecturalDebt.length} debt items.`;

      const result: ArchitectureResult = {
        architectureScore,
        analysisSummary,
        architecturePatterns,
        designPrinciples,
        architecturalDebt,
        confidenceScore: Math.min(
          1,
          (files.length + dependencyGraph.nodes.length) / 100,
        ),
      };

      logger.info("Architecture analysis completed", {
        architectureScore,
        patternCount: architecturePatterns.length,
      });

      return result;
    } catch (error) {
      logger.error("Failed to analyze architecture", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }

  /**
   * Identify common architecture patterns in the codebase
   * @param files - Array of file content objects
   * @param dependencyGraph - Dependency graph
   * @returns Array of identified architecture patterns
   */
  private static identifyArchitecturePatterns(
    files: FileContent[],
    dependencyGraph: DependencyGraph,
  ): ArchitecturePattern[] {
    const patterns: ArchitecturePattern[] = [];

    // Check for MVC pattern
    const hasControllers = files.some(
      (f) => f.path.includes("controller") || f.path.includes("Controller"),
    );
    const hasModels = files.some(
      (f) => f.path.includes("model") || f.path.includes("Model"),
    );
    const hasViews = files.some(
      (f) => f.path.includes("view") || f.path.includes("View"),
    );

    if (hasControllers && hasModels && hasViews) {
      const mvcFiles = files
        .filter(
          (f) =>
            f.path.includes("controller") ||
            f.path.includes("Controller") ||
            f.path.includes("model") ||
            f.path.includes("Model") ||
            f.path.includes("view") ||
            f.path.includes("View"),
        )
        .map((f) => f.path);

      patterns.push({
        name: "MVC",
        description: "Model-View-Controller architectural pattern",
        files: mvcFiles,
        adherence: 0.8,
      });
    }

    // Check for layered architecture
    const hasLayers = files.some(
      (f) =>
        f.path.includes("service") ||
        f.path.includes("repository") ||
        f.path.includes("controller") ||
        f.path.includes("dto"),
    );

    if (hasLayers) {
      const layerFiles = files
        .filter(
          (f) =>
            f.path.includes("service") ||
            f.path.includes("repository") ||
            f.path.includes("controller") ||
            f.path.includes("dto"),
        )
        .map((f) => f.path);

      patterns.push({
        name: "Layered Architecture",
        description:
          "Traditional layered architecture with separation of concerns",
        files: layerFiles,
        adherence: 0.7,
      });
    }

    // Check for microservices pattern (based on directory structure)
    const hasServicesDir = files.some((f) => f.path.includes("services/"));
    if (hasServicesDir) {
      const serviceFiles = files
        .filter((f) => f.path.includes("services/"))
        .map((f) => f.path);

      patterns.push({
        name: "Service-based",
        description: "Service-based architecture with modular components",
        files: serviceFiles,
        adherence: 0.6,
      });
    }

    return patterns;
  }

  /**
   * Evaluate adherence to design principles
   * @param files - Array of file content objects
   * @param dependencyGraph - Dependency graph
   * @returns Array of design principles evaluation
   */
  private static evaluateDesignPrinciples(
    files: FileContent[],
    dependencyGraph: DependencyGraph,
  ): DesignPrinciple[] {
    const principles: DesignPrinciple[] = [];

    // Single Responsibility Principle
    const largeFiles = files.filter((f) => f.size > 500); // Files larger than 500 lines
    const srpViolations = largeFiles.map((f) => f.path);

    principles.push({
      name: "Single Responsibility Principle",
      description: "Each class/module should have only one reason to change",
      violations: srpViolations,
      adherence: Math.max(
        0.1,
        1 - srpViolations.length / Math.max(1, files.length),
      ),
    });

    // Dependency Inversion Principle
    // Check for circular dependencies
    const circularDeps = this.findCircularDependencies(dependencyGraph);
    const dipViolations = circularDeps.map(
      (dep) => `${dep.source} -> ${dep.target}`,
    );

    principles.push({
      name: "Dependency Inversion Principle",
      description: "High-level modules should not depend on low-level modules",
      violations: dipViolations,
      adherence: Math.max(
        0.1,
        1 - dipViolations.length / Math.max(1, dependencyGraph.edges.length),
      ),
    });

    // Open/Closed Principle
    // Check for hardcoded values that should be configurable
    const hardcodedValues: string[] = [];
    files.forEach((file) => {
      if (file.content.includes("new ") && file.content.includes("()")) {
        hardcodedValues.push(file.path);
      }
    });

    principles.push({
      name: "Open/Closed Principle",
      description:
        "Software entities should be open for extension but closed for modification",
      violations: hardcodedValues,
      adherence: Math.max(
        0.1,
        1 - hardcodedValues.length / Math.max(1, files.length),
      ),
    });

    return principles;
  }

  /**
   * Detect architectural debt items
   * @param files - Array of file content objects
   * @param dependencyGraph - Dependency graph
   * @returns Array of architectural debt items
   */
  private static detectArchitecturalDebt(
    files: FileContent[],
    dependencyGraph: DependencyGraph,
  ): ArchitecturalDebt[] {
    const debtItems: ArchitecturalDebt[] = [];

    // Check for god classes (files that are too large)
    files.forEach((file) => {
      if (file.size > 1000) {
        debtItems.push({
          pattern: "God Class",
          file: file.path,
          line: 1,
          description:
            "File is too large and likely violates single responsibility principle",
          severity: "high",
          remediation: "Break this file into smaller, more focused modules",
        });
      }
    });

    // Check for circular dependencies
    const circularDeps = this.findCircularDependencies(dependencyGraph);
    circularDeps.forEach((dep) => {
      debtItems.push({
        pattern: "Circular Dependency",
        file: dep.source,
        line: 1,
        description: `Circular dependency detected between ${dep.source} and ${dep.target}`,
        severity: "critical",
        remediation:
          "Refactor to remove circular dependency using dependency inversion",
      });
    });

    // Check for tight coupling (too many dependencies)
    const dependencyCounts: Record<string, number> = {};
    dependencyGraph.edges.forEach((edge) => {
      dependencyCounts[edge.source] = (dependencyCounts[edge.source] || 0) + 1;
    });

    Object.entries(dependencyCounts).forEach(([file, count]) => {
      if (count > 10) {
        debtItems.push({
          pattern: "Tight Coupling",
          file,
          line: 1,
          description: `File has too many dependencies (${count})`,
          severity: "medium",
          remediation:
            "Reduce dependencies by applying dependency inversion or facade patterns",
        });
      }
    });

    return debtItems;
  }

  /**
   * Find circular dependencies in the dependency graph
   * @param dependencyGraph - Dependency graph
   * @returns Array of circular dependencies
   */
  private static findCircularDependencies(
    dependencyGraph: DependencyGraph,
  ): Array<{ source: string; target: string }> {
    const circularDeps: Array<{ source: string; target: string }> = [];
    const adjacencyList: Record<string, string[]> = {};

    // Build adjacency list
    dependencyGraph.edges.forEach((edge) => {
      if (!adjacencyList[edge.source]) {
        adjacencyList[edge.source] = [];
      }
      adjacencyList[edge.source].push(edge.target);
    });

    // Simple cycle detection (for demonstration purposes)
    Object.entries(adjacencyList).forEach(([source, targets]) => {
      targets.forEach((target) => {
        if (adjacencyList[target] && adjacencyList[target].includes(source)) {
          circularDeps.push({ source, target });
        }
      });
    });

    return circularDeps;
  }

  /**
   * Calculate overall architecture score
   * @param patterns - Architecture patterns
   * @param principles - Design principles
   * @param debt - Architectural debt items
   * @returns Architecture score (0-100)
   */
  private static calculateArchitectureScore(
    patterns: ArchitecturePattern[],
    principles: DesignPrinciple[],
    debt: ArchitecturalDebt[],
  ): number {
    // Calculate pattern score (30% weight)
    const patternScore =
      patterns.length > 0
        ? (patterns.reduce((sum, p) => sum + p.adherence, 0) /
            patterns.length) *
          30
        : 0;

    // Calculate principle score (40% weight)
    const principleScore =
      principles.length > 0
        ? (principles.reduce((sum, p) => sum + p.adherence, 0) /
            principles.length) *
          40
        : 0;

    // Calculate debt penalty (30% weight)
    const criticalDebt = debt.filter((d) => d.severity === "critical").length;
    const highDebt = debt.filter((d) => d.severity === "high").length;
    const mediumDebt = debt.filter((d) => d.severity === "medium").length;

    const debtPenalty = Math.min(
      30,
      criticalDebt * 10 + highDebt * 5 + mediumDebt * 2,
    );

    const totalScore = Math.max(
      0,
      patternScore + principleScore + (30 - debtPenalty),
    );
    return Math.round(totalScore);
  }
}
