import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "architecture-analyzer" });

type LayerCounts = Record<
  "presentation" | "business" | "data" | "common",
  number
>;

export interface ArchitectureAnalysisResult {
  architectureScore: number;
  architecturePatterns: ArchitecturePattern[];
  designPrinciples: DesignPrinciple[];
  architecturalDebt: ArchitecturalDebtItem[];
  confidenceScore: number;
  analysisSummary: string;
}

export interface ArchitecturePattern {
  id: string;
  name: string;
  category: string;
  prevalence: number;
  qualityScore: number;
  files: string[];
  description: string;
  recommendations: string[];
}

export interface DesignPrinciple {
  id: string;
  principle: string;
  adherence: number;
  violations: Violation[];
  examples: string[];
}

export interface Violation {
  file: string;
  line?: number;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
}

export interface ArchitecturalDebtItem {
  id: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  file: string;
  line?: number;
  description: string;
  impact: string;
  recommendation: string;
}

export interface CodeFile {
  path: string;
  content: string;
  language: string;
  size: number;
}

export interface DependencyGraph {
  nodes: DependencyNode[];
  edges: DependencyEdge[];
}

export interface DependencyNode {
  id: string;
  type: string;
  name: string;
  file: string;
}

export interface DependencyEdge {
  source: string;
  target: string;
  type: string;
  weight: number;
}

export class ArchitectureAnalyzer {
  constructor() {}

  /**
   * Analyze architecture patterns and design principles in code files
   * @param files - Array of code files to analyze
   * @param dependencyGraph - Dependency graph of the codebase
   * @returns Architecture analysis results
   */
  public async analyzeArchitecture(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): Promise<ArchitectureAnalysisResult> {
    try {
      logger.info("Analyzing architecture patterns and design principles", {
        fileCount: files.length,
        nodeCount: dependencyGraph.nodes.length,
        edgeCount: dependencyGraph.edges.length,
      });

      // Detect architecture patterns
      const architecturePatterns = this.detectArchitecturePatterns(
        files,
        dependencyGraph,
      );

      // Evaluate design principles
      const designPrinciples = this.evaluateDesignPrinciples(
        files,
        dependencyGraph,
      );

      // Identify architectural debt
      const architecturalDebt = this.identifyArchitecturalDebt(
        files,
        dependencyGraph,
      );

      // Calculate architecture score
      const architectureScore = this.calculateArchitectureScore(
        architecturePatterns,
        designPrinciples,
        architecturalDebt,
      );

      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(
        files,
        dependencyGraph,
      );

      // Generate summary
      const analysisSummary = this.generateAnalysisSummary(
        architectureScore,
        architecturePatterns,
        designPrinciples,
      );

      logger.info("Architecture analysis completed successfully", {
        architectureScore,
        patternCount: architecturePatterns.length,
        principleCount: designPrinciples.length,
      });

      return {
        architectureScore,
        architecturePatterns,
        designPrinciples,
        architecturalDebt,
        confidenceScore,
        analysisSummary,
      };
    } catch (error) {
      logger.error("Failed to analyze architecture", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Detect common architecture patterns in code files
   * @param files - Array of code files
   * @param dependencyGraph - Dependency graph
   * @returns Array of architecture patterns
   */
  private detectArchitecturePatterns(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): ArchitecturePattern[] {
    const patterns: ArchitecturePattern[] = [];

    // Pattern 1: Layered Architecture
    const layeredPattern = this.detectLayeredArchitecture(files);
    if (layeredPattern) {
      patterns.push(layeredPattern);
    }

    // Pattern 2: Microservices Architecture
    const microservicesPattern = this.detectMicroservicesArchitecture(
      files,
      dependencyGraph,
    );
    if (microservicesPattern) {
      patterns.push(microservicesPattern);
    }

    // Pattern 3: MVC Pattern
    const mvcPattern = this.detectMVCPattern(files);
    if (mvcPattern) {
      patterns.push(mvcPattern);
    }

    // Pattern 4: Repository Pattern
    const repositoryPattern = this.detectRepositoryPattern(files);
    if (repositoryPattern) {
      patterns.push(repositoryPattern);
    }

    // Pattern 5: Dependency Injection
    const diPattern = this.detectDependencyInjectionPattern(files);
    if (diPattern) {
      patterns.push(diPattern);
    }

    // Pattern 6: Observer Pattern
    const observerPattern = this.detectObserverPattern(files);
    if (observerPattern) {
      patterns.push(observerPattern);
    }

    // Pattern 7: Factory Pattern
    const factoryPattern = this.detectFactoryPattern(files);
    if (factoryPattern) {
      patterns.push(factoryPattern);
    }

    // Pattern 8: Singleton Pattern
    const singletonPattern = this.detectSingletonPattern(files);
    if (singletonPattern) {
      patterns.push(singletonPattern);
    }

    return patterns;
  }

  /**
   * Detect layered architecture pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectLayeredArchitecture(
    files: CodeFile[],
  ): ArchitecturePattern | null {
    const layers: LayerCounts = {
      presentation: 0,
      business: 0,
      data: 0,
      common: 0,
    };

    files.forEach((file) => {
      if (
        file.path.includes("/ui/") ||
        file.path.includes("/view/") ||
        file.path.includes("/presentation/")
      ) {
        layers.presentation++;
      } else if (
        file.path.includes("/service/") ||
        file.path.includes("/business/") ||
        file.path.includes("/logic/")
      ) {
        layers.business++;
      } else if (
        file.path.includes("/repository/") ||
        file.path.includes("/dao/") ||
        file.path.includes("/data/")
      ) {
        layers.data++;
      } else if (
        file.path.includes("/common/") ||
        file.path.includes("/shared/") ||
        file.path.includes("/util/")
      ) {
        layers.common++;
      }
    });

    const totalLayeredFiles = Object.values(layers).reduce((a, b) => a + b, 0);
    const prevalence =
      files.length > 0 ? (totalLayeredFiles / files.length) * 100 : 0;

    if (prevalence > 30) {
      return {
        id: "layered_architecture",
        name: "Layered Architecture",
        category: "architectural",
        prevalence,
        qualityScore: this.evaluateLayeredArchitectureQuality(layers),
        files: files
          .filter(
            (f) =>
              f.path.includes("/ui/") ||
              f.path.includes("/view/") ||
              f.path.includes("/presentation/") ||
              f.path.includes("/service/") ||
              f.path.includes("/business/") ||
              f.path.includes("/logic/") ||
              f.path.includes("/repository/") ||
              f.path.includes("/dao/") ||
              f.path.includes("/data/") ||
              f.path.includes("/common/") ||
              f.path.includes("/shared/") ||
              f.path.includes("/util/"),
          )
          .map((f) => f.path),
        description:
          "Code is organized into distinct layers (presentation, business, data) with clear separation of concerns",
        recommendations: [
          "Ensure layers only depend on lower layers",
          "Avoid circular dependencies between layers",
          "Keep layer boundaries clear and consistent",
        ],
      };
    }

    return null;
  }

  /**
   * Evaluate quality of layered architecture
   * @param layers - Layer counts
   * @returns Quality score
   */
  private evaluateLayeredArchitectureQuality(layers: LayerCounts): number {
    // Check for balanced layer distribution
    const values = Object.values(layers);
    const avg =
      values.reduce((a: number, b: number) => a + b, 0) / values.length;
    const variance =
      values.reduce((a: number, b: number) => a + Math.pow(b - avg, 2), 0) /
      values.length;
    const balanceScore = 100 - Math.min(100, (variance / avg) * 50);

    // Check for layer completeness
    const completenessScore = Object.values(layers).every(
      (count: number) => count > 0,
    )
      ? 100
      : 70;

    return (balanceScore + completenessScore) / 2;
  }

  /**
   * Detect microservices architecture pattern
   * @param files - Array of code files
   * @param dependencyGraph - Dependency graph
   * @returns Architecture pattern or null
   */
  private detectMicroservicesArchitecture(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): ArchitecturePattern | null {
    // Look for service directories
    const serviceDirs = files
      .filter(
        (f) => f.path.includes("/service/") || f.path.includes("-service/"),
      )
      .map((f) => {
        const parts = f.path.split("/");
        const serviceIndex = parts.indexOf("service");
        const candidate =
          serviceIndex > 0
            ? parts[serviceIndex - 1]
            : parts.find((p) => p.includes("-service"));
        return candidate || null;
      })
      .filter((value): value is string => value !== null);

    const uniqueServices = Array.from(new Set(serviceDirs));
    const serviceCount = uniqueServices.length;

    if (serviceCount >= 3) {
      return {
        id: "microservices_architecture",
        name: "Microservices Architecture",
        category: "architectural",
        prevalence: Math.min(100, serviceCount * 10),
        qualityScore: this.evaluateMicroservicesQuality(
          dependencyGraph,
          uniqueServices,
        ),
        files: files
          .filter(
            (f) => f.path.includes("/service/") || f.path.includes("-service/"),
          )
          .map((f) => f.path),
        description: `Code is organized into ${serviceCount} distinct services with separate responsibilities`,
        recommendations: [
          "Ensure services are loosely coupled",
          "Minimize cross-service dependencies",
          "Implement proper service discovery and communication",
        ],
      };
    }

    return null;
  }

  /**
   * Evaluate quality of microservices architecture
   * @param dependencyGraph - Dependency graph
   * @param services - Service names
   * @returns Quality score
   */
  private evaluateMicroservicesQuality(
    dependencyGraph: DependencyGraph,
    services: string[],
  ): number {
    // Check for service isolation (low cross-service dependencies)
    let crossServiceDependencies = 0;
    let totalDependencies = dependencyGraph.edges.length;

    dependencyGraph.edges.forEach((edge) => {
      const sourceService = this.extractServiceName(edge.source);
      const targetService = this.extractServiceName(edge.target);

      if (sourceService && targetService && sourceService !== targetService) {
        crossServiceDependencies++;
      }
    });

    const isolationScore =
      totalDependencies > 0
        ? 100 -
          Math.min(100, (crossServiceDependencies / totalDependencies) * 100)
        : 100;

    // Check for balanced service distribution
    const serviceFileCounts: { [key: string]: number } = {};
    dependencyGraph.nodes.forEach((node) => {
      const serviceName = this.extractServiceName(node.file);
      if (serviceName) {
        serviceFileCounts[serviceName] =
          (serviceFileCounts[serviceName] || 0) + 1;
      }
    });

    const counts = Object.values(serviceFileCounts);
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length || 1;
    const variance =
      counts.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / counts.length;
    const balanceScore = 100 - Math.min(100, (variance / avg) * 50);

    return (isolationScore + balanceScore) / 2;
  }

  /**
   * Extract service name from file path
   * @param filePath - File path
   * @returns Service name or null
   */
  private extractServiceName(filePath: string): string | null {
    const serviceMatch =
      filePath.match(/\/([^\/]+)-service\//) ||
      filePath.match(/\/service\/([^\/]+)/) ||
      filePath.match(/\/([^\/]+)\/service\//);
    return serviceMatch ? serviceMatch[1] : null;
  }

  /**
   * Detect MVC pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectMVCPattern(files: CodeFile[]): ArchitecturePattern | null {
    const mvcComponents = {
      models: 0,
      views: 0,
      controllers: 0,
    };

    files.forEach((file) => {
      if (file.path.includes("/model/") || file.path.includes("/models/")) {
        mvcComponents.models++;
      } else if (
        file.path.includes("/view/") ||
        file.path.includes("/views/")
      ) {
        mvcComponents.views++;
      } else if (
        file.path.includes("/controller/") ||
        file.path.includes("/controllers/")
      ) {
        mvcComponents.controllers++;
      }
    });

    const totalMVCFiles = Object.values(mvcComponents).reduce(
      (a, b) => a + b,
      0,
    );
    const prevalence =
      files.length > 0 ? (totalMVCFiles / files.length) * 100 : 0;

    if (
      prevalence > 20 &&
      Object.values(mvcComponents).every((count) => count > 0)
    ) {
      return {
        id: "mvc_pattern",
        name: "Model-View-Controller (MVC)",
        category: "design",
        prevalence,
        qualityScore: 85,
        files: files
          .filter(
            (f) =>
              f.path.includes("/model/") ||
              f.path.includes("/models/") ||
              f.path.includes("/view/") ||
              f.path.includes("/views/") ||
              f.path.includes("/controller/") ||
              f.path.includes("/controllers/"),
          )
          .map((f) => f.path),
        description:
          "Code follows the Model-View-Controller pattern separating data, presentation, and control logic",
        recommendations: [
          "Keep models focused on data logic only",
          "Ensure views contain minimal logic",
          "Controllers should coordinate between models and views",
        ],
      };
    }

    return null;
  }

  /**
   * Detect repository pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectRepositoryPattern(
    files: CodeFile[],
  ): ArchitecturePattern | null {
    const repositoryFiles = files.filter(
      (f) =>
        f.path.includes("/repository/") ||
        f.path.includes("/repositories/") ||
        f.path.includes("Repository.ts") ||
        f.path.includes("Repository.js"),
    );

    if (repositoryFiles.length > 2) {
      return {
        id: "repository_pattern",
        name: "Repository Pattern",
        category: "design",
        prevalence: (repositoryFiles.length / files.length) * 100,
        qualityScore: 80,
        files: repositoryFiles.map((f) => f.path),
        description:
          "Data access logic is encapsulated in repository classes, separating data access from business logic",
        recommendations: [
          "Ensure repositories only handle data access concerns",
          "Avoid business logic in repositories",
          "Use consistent repository interfaces",
        ],
      };
    }

    return null;
  }

  /**
   * Detect dependency injection pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectDependencyInjectionPattern(
    files: CodeFile[],
  ): ArchitecturePattern | null {
    let diUsageCount = 0;

    files.forEach((file) => {
      // Look for common DI patterns
      if (
        file.content.includes("@Inject") ||
        file.content.includes("@Autowired") ||
        (file.content.includes("constructor(") &&
          file.content.includes("private") &&
          file.content.includes(":"))
      ) {
        diUsageCount++;
      }
    });

    const prevalence =
      files.length > 0 ? (diUsageCount / files.length) * 100 : 0;

    if (prevalence > 15) {
      return {
        id: "dependency_injection",
        name: "Dependency Injection",
        category: "design",
        prevalence,
        qualityScore: 88,
        files: files
          .filter(
            (f) =>
              f.content.includes("@Inject") ||
              f.content.includes("@Autowired") ||
              (f.content.includes("constructor(") &&
                f.content.includes("private") &&
                f.content.includes(":")),
          )
          .map((f) => f.path),
        description:
          "Dependencies are injected rather than created directly, promoting loose coupling and testability",
        recommendations: [
          "Use constructor injection for required dependencies",
          "Avoid service location pattern",
          "Keep dependency injection containers simple",
        ],
      };
    }

    return null;
  }

  /**
   * Detect observer pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectObserverPattern(files: CodeFile[]): ArchitecturePattern | null {
    let observerUsageCount = 0;

    files.forEach((file) => {
      // Look for observer pattern indicators
      if (
        file.content.includes("addEventListener") ||
        file.content.includes("on(") ||
        file.content.includes("subscribe") ||
        file.content.includes("Observable") ||
        file.content.includes("Subject")
      ) {
        observerUsageCount++;
      }
    });

    const prevalence =
      files.length > 0 ? (observerUsageCount / files.length) * 100 : 0;

    if (prevalence > 10) {
      return {
        id: "observer_pattern",
        name: "Observer Pattern",
        category: "design",
        prevalence,
        qualityScore: 82,
        files: files
          .filter(
            (f) =>
              f.content.includes("addEventListener") ||
              f.content.includes("on(") ||
              f.content.includes("subscribe") ||
              f.content.includes("Observable") ||
              f.content.includes("Subject"),
          )
          .map((f) => f.path),
        description:
          "Event-driven communication pattern where objects subscribe to and receive notifications from subjects",
        recommendations: [
          "Avoid memory leaks by unsubscribing properly",
          "Keep observer logic simple and focused",
          "Consider using reactive programming libraries",
        ],
      };
    }

    return null;
  }

  /**
   * Detect factory pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectFactoryPattern(files: CodeFile[]): ArchitecturePattern | null {
    let factoryUsageCount = 0;

    files.forEach((file) => {
      // Look for factory pattern indicators
      if (
        file.content.includes("Factory") &&
        (file.content.includes("create") ||
          file.content.includes("getInstance"))
      ) {
        factoryUsageCount++;
      }
    });

    const prevalence =
      files.length > 0 ? (factoryUsageCount / files.length) * 100 : 0;

    if (prevalence > 5) {
      return {
        id: "factory_pattern",
        name: "Factory Pattern",
        category: "design",
        prevalence,
        qualityScore: 78,
        files: files
          .filter(
            (f) =>
              f.content.includes("Factory") &&
              (f.content.includes("create") ||
                f.content.includes("getInstance")),
          )
          .map((f) => f.path),
        description:
          "Objects are created through factory methods rather than direct instantiation, allowing for flexible object creation",
        recommendations: [
          "Keep factory methods simple and focused",
          "Consider using abstract factories for complex hierarchies",
          "Avoid complex conditional logic in factories",
        ],
      };
    }

    return null;
  }

  /**
   * Detect singleton pattern
   * @param files - Array of code files
   * @returns Architecture pattern or null
   */
  private detectSingletonPattern(
    files: CodeFile[],
  ): ArchitecturePattern | null {
    let singletonUsageCount = 0;

    files.forEach((file) => {
      // Look for singleton pattern indicators
      if (
        (file.content.includes("getInstance") &&
          file.content.includes("static")) ||
        file.content.includes("new Singleton") ||
        file.content.includes("@Singleton")
      ) {
        singletonUsageCount++;
      }
    });

    const prevalence =
      files.length > 0 ? (singletonUsageCount / files.length) * 100 : 0;

    if (prevalence > 3) {
      return {
        id: "singleton_pattern",
        name: "Singleton Pattern",
        category: "design",
        prevalence,
        qualityScore: 70, // Lower score as singletons can be problematic
        files: files
          .filter(
            (f) =>
              (f.content.includes("getInstance") &&
                f.content.includes("static")) ||
              f.content.includes("new Singleton") ||
              f.content.includes("@Singleton"),
          )
          .map((f) => f.path),
        description:
          "Classes restricted to single instances with global access points",
        recommendations: [
          "Consider if singleton is truly necessary",
          "Ensure thread safety if needed",
          "Prefer dependency injection over singletons when possible",
        ],
      };
    }

    return null;
  }

  /**
   * Evaluate design principles adherence
   * @param files - Array of code files
   * @param dependencyGraph - Dependency graph
   * @returns Array of design principles
   */
  private evaluateDesignPrinciples(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): DesignPrinciple[] {
    const principles: DesignPrinciple[] = [];

    // Principle 1: Single Responsibility Principle
    principles.push(this.evaluateSingleResponsibilityPrinciple(files));

    // Principle 2: Open/Closed Principle
    principles.push(this.evaluateOpenClosedPrinciple(files));

    // Principle 3: Liskov Substitution Principle
    principles.push(this.evaluateLiskovSubstitutionPrinciple(files));

    // Principle 4: Interface Segregation Principle
    principles.push(this.evaluateInterfaceSegregationPrinciple(files));

    // Principle 5: Dependency Inversion Principle
    principles.push(
      this.evaluateDependencyInversionPrinciple(files, dependencyGraph),
    );

    // Principle 6: DRY (Don't Repeat Yourself)
    principles.push(this.evaluateDRYPrinciple(files));

    // Principle 7: KISS (Keep It Simple, Stupid)
    principles.push(this.evaluateKISSPrinciple(files));

    // Principle 8: YAGNI (You Aren't Gonna Need It)
    principles.push(this.evaluateYAGNIPrinciple(files));

    return principles;
  }

  /**
   * Evaluate Single Responsibility Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateSingleResponsibilityPrinciple(
    files: CodeFile[],
  ): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    files.forEach((file) => {
      // Look for classes with too many responsibilities
      const classMatches = file.content.match(/class\s+\w+/g) || [];
      const methodMatches =
        file.content.match(
          /\bfunction\s+\w+|\w+\s*=\s*function|\w+\s*\(.*\)\s*=>/g,
        ) || [];

      if (classMatches.length > 0 && methodMatches.length > 20) {
        violations.push({
          file: file.path,
          description: `Class in file may have too many responsibilities (${methodMatches.length} methods)`,
          severity: methodMatches.length > 30 ? "high" : "medium",
        });
      }

      if (classMatches.length > 0) {
        examples.push(
          `${file.path}: Class with ${methodMatches.length} methods`,
        );
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 5) : 95;

    return {
      id: "single_responsibility",
      principle: "Single Responsibility Principle",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Evaluate Open/Closed Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateOpenClosedPrinciple(files: CodeFile[]): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    files.forEach((file) => {
      // Look for modification rather than extension patterns
      const switchStatements = (file.content.match(/switch\s*\(/g) || [])
        .length;
      const longIfChains = (
        file.content.match(/if\s*\(.*\)\s*\{[\s\S]*?\}\s*else\s*if/g) || []
      ).length;

      if (switchStatements > 2) {
        violations.push({
          file: file.path,
          description: `File contains ${switchStatements} switch statements that may violate open/closed principle`,
          severity: switchStatements > 3 ? "high" : "medium",
        });
      }

      if (switchStatements > 0) {
        examples.push(
          `${file.path}: Contains ${switchStatements} switch statements`,
        );
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 10) : 90;

    return {
      id: "open_closed",
      principle: "Open/Closed Principle",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Evaluate Liskov Substitution Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateLiskovSubstitutionPrinciple(
    files: CodeFile[],
  ): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    files.forEach((file) => {
      // Look for inheritance and method overriding patterns
      const extendsMatches = (file.content.match(/extends\s+\w+/g) || [])
        .length;
      const overrideMatches = (file.content.match(/override|\@Override/g) || [])
        .length;

      if (extendsMatches > 0 && overrideMatches === 0) {
        // Potential violation - inheritance without method overriding
        violations.push({
          file: file.path,
          description:
            "Class extends another but does not override methods, may violate LSP",
          severity: "low",
        });
      }

      if (extendsMatches > 0) {
        examples.push(`${file.path}: Extends another class`);
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 3) : 85;

    return {
      id: "liskov_substitution",
      principle: "Liskov Substitution Principle",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Evaluate Interface Segregation Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateInterfaceSegregationPrinciple(
    files: CodeFile[],
  ): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    files.forEach((file) => {
      // Look for large interfaces
      const interfaceMatches =
        file.content.match(/interface\s+\w+\s*\{[\s\S]*?\}/g) || [];

      interfaceMatches.forEach((match) => {
        const methodCount = (match.match(/\b\w+\s*\(/g) || []).length;
        if (methodCount > 8) {
          const line = file.content
            .substring(0, file.content.indexOf(match))
            .split("\n").length;
          violations.push({
            file: file.path,
            line,
            description: `Interface with ${methodCount} methods may violate interface segregation principle`,
            severity: methodCount > 12 ? "high" : "medium",
          });
        }
      });

      if (interfaceMatches.length > 0) {
        interfaceMatches.forEach((match, index) => {
          const methodCount = (match.match(/\b\w+\s*\(/g) || []).length;
          examples.push(
            `${file.path}: Interface ${index + 1} with ${methodCount} methods`,
          );
        });
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 8) : 88;

    return {
      id: "interface_segregation",
      principle: "Interface Segregation Principle",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Evaluate Dependency Inversion Principle
   * @param files - Array of code files
   * @param dependencyGraph - Dependency graph
   * @returns Design principle evaluation
   */
  private evaluateDependencyInversionPrinciple(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    // Check for high-level modules depending on low-level modules
    dependencyGraph.edges.forEach((edge) => {
      if (
        edge.source.includes("controller") &&
        edge.target.includes("implementation")
      ) {
        violations.push({
          file: edge.source,
          description:
            "High-level module depends on low-level implementation details",
          severity: "medium",
        });
      }
    });

    // Look for direct instantiation of concrete classes
    files.forEach((file) => {
      const newMatches = (file.content.match(/new\s+\w+/g) || []).length;
      if (newMatches > 3) {
        violations.push({
          file: file.path,
          description: `File directly instantiates ${newMatches} concrete classes, may violate DIP`,
          severity: newMatches > 5 ? "high" : "medium",
        });
      }

      if (newMatches > 0) {
        examples.push(
          `${file.path}: Instantiates ${newMatches} concrete classes`,
        );
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 6) : 82;

    return {
      id: "dependency_inversion",
      principle: "Dependency Inversion Principle",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Evaluate DRY Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateDRYPrinciple(files: CodeFile[]): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    // Simple check for code duplication
    const fileContents = files.map((f) => f.content);
    const totalLines = fileContents.reduce(
      (sum, content) => sum + content.split("\n").length,
      0,
    );

    // This is a simplified check - in practice, more sophisticated duplication detection would be used
    const similarFileCount = files.filter((file, index) => {
      return files.some(
        (otherFile, otherIndex) =>
          index !== otherIndex &&
          file.content.length > 100 &&
          otherFile.content.length > 100 &&
          file.content.substring(0, 50) === otherFile.content.substring(0, 50),
      );
    }).length;

    if (similarFileCount > 0) {
      violations.push({
        file: "multiple files",
        description: `${similarFileCount} files may contain duplicated code`,
        severity: similarFileCount > 3 ? "high" : "medium",
      });
    }

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 15) : 92;

    return {
      id: "dry_principle",
      principle: "Don't Repeat Yourself (DRY)",
      adherence,
      violations,
      examples: [`Analyzed ${files.length} files for duplication`],
    };
  }

  /**
   * Evaluate KISS Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateKISSPrinciple(files: CodeFile[]): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    files.forEach((file) => {
      // Check for overly complex methods
      const lines = file.content.split("\n");
      let complexMethodLines = 0;

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes("function ") || lines[i].includes("=>")) {
          let methodLines = 0;
          let braceCount = 0;

          for (let j = i; j < lines.length && methodLines < 100; j++) {
            methodLines++;
            if (lines[j].includes("{")) braceCount++;
            if (lines[j].includes("}")) braceCount--;
            if (braceCount === 0 && lines[j].includes("}")) break;
          }

          if (methodLines > 50) {
            complexMethodLines += methodLines;
            violations.push({
              file: file.path,
              description: `Method with ${methodLines} lines may be too complex`,
              severity: methodLines > 100 ? "high" : "medium",
            });
          }
        }
      }

      if (complexMethodLines > 0) {
        examples.push(
          `${file.path}: Contains complex methods (${complexMethodLines} total complex lines)`,
        );
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 12) : 87;

    return {
      id: "kiss_principle",
      principle: "Keep It Simple, Stupid (KISS)",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Evaluate YAGNI Principle
   * @param files - Array of code files
   * @returns Design principle evaluation
   */
  private evaluateYAGNIPrinciple(files: CodeFile[]): DesignPrinciple {
    const violations: Violation[] = [];
    const examples: string[] = [];

    files.forEach((file) => {
      // Look for TODO comments and unused code
      const todoMatches = (file.content.match(/TODO|FIXME/g) || []).length;
      const unusedMatches = (
        file.content.match(/unused|not used|temp|temporary/gi) || []
      ).length;

      if (todoMatches > 2) {
        violations.push({
          file: file.path,
          description: `File contains ${todoMatches} TODO/FIXME comments, may indicate YAGNI violations`,
          severity: todoMatches > 5 ? "high" : "medium",
        });
      }

      if (unusedMatches > 1) {
        violations.push({
          file: file.path,
          description: `File contains ${unusedMatches} references to unused code`,
          severity: "low",
        });
      }

      if (todoMatches > 0 || unusedMatches > 0) {
        examples.push(
          `${file.path}: ${todoMatches} TODOs, ${unusedMatches} unused references`,
        );
      }
    });

    const adherence =
      violations.length > 0 ? Math.max(0, 100 - violations.length * 4) : 89;

    return {
      id: "yagni_principle",
      principle: "You Aren't Gonna Need It (YAGNI)",
      adherence,
      violations,
      examples,
    };
  }

  /**
   * Identify architectural debt items
   * @param files - Array of code files
   * @param dependencyGraph - Dependency graph
   * @returns Array of architectural debt items
   */
  private identifyArchitecturalDebt(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): ArchitecturalDebtItem[] {
    const debtItems: ArchitecturalDebtItem[] = [];

    // Debt 1: Circular dependencies
    const circularDeps = this.findCircularDependencies(dependencyGraph);
    circularDeps.forEach((dep) => {
      debtItems.push({
        id: `circular_dependency_${dep.source}_${dep.target}`,
        type: "circular_dependency",
        severity: "high",
        file: dep.source,
        description: `Circular dependency between ${dep.source} and ${dep.target}`,
        impact:
          "Makes modules tightly coupled and difficult to test or refactor",
        recommendation:
          "Refactor to remove circular dependency, possibly by introducing an interface or moving shared code",
      });
    });

    // Debt 2: God classes
    files.forEach((file) => {
      const classMatches = file.content.match(/class\s+\w+/g) || [];
      const methodMatches =
        file.content.match(
          /\bfunction\s+\w+|\w+\s*=\s*function|\w+\s*\(.*\)\s*=>/g,
        ) || [];

      if (classMatches.length > 0 && methodMatches.length > 25) {
        debtItems.push({
          id: `god_class_${file.path}`,
          type: "god_class",
          severity: methodMatches.length > 40 ? "critical" : "high",
          file: file.path,
          description: `Class with ${methodMatches.length} methods may be a god class`,
          impact:
            "Violates single responsibility principle and makes code difficult to maintain",
          recommendation:
            "Split class into smaller, focused classes with single responsibilities",
        });
      }
    });

    // Debt 3: Feature envy
    files.forEach((file) => {
      // Look for methods that heavily use methods/properties from another class
      const methodMatches =
        file.content.match(/\bfunction\s+\w+\s*\([^)]*\)\s*\{[\s\S]*?\}/g) ||
        [];

      methodMatches.forEach((method) => {
        const externalCalls = (method.match(/\w+\.\w+/g) || []).length;
        if (externalCalls > 10) {
          const line = file.content
            .substring(0, file.content.indexOf(method))
            .split("\n").length;
          debtItems.push({
            id: `feature_envy_${file.path}_${line}`,
            type: "feature_envy",
            severity: "medium",
            file: file.path,
            line,
            description: `Method with ${externalCalls} external calls may suffer from feature envy`,
            impact: "Indicates method may belong in another class",
            recommendation:
              "Move method to the class it primarily interacts with",
          });
        }
      });
    });

    // Debt 4: Inappropriate intimacy
    dependencyGraph.edges.forEach((edge) => {
      if (edge.weight > 15) {
        // High coupling
        debtItems.push({
          id: `inappropriate_intimacy_${edge.source}_${edge.target}`,
          type: "inappropriate_intimacy",
          severity: "high",
          file: edge.source,
          description: `High coupling (${edge.weight}) between ${edge.source} and ${edge.target}`,
          impact:
            "Creates tight coupling that makes system fragile and difficult to change",
          recommendation:
            "Introduce interfaces or use dependency inversion to reduce coupling",
        });
      }
    });

    // Debt 5: Shotgun surgery
    // Look for changes that require modifications across many files
    const fileChangeCounts: { [key: string]: number } = {};
    files.forEach((file) => {
      const configRefs = (file.content.match(/config|configuration/gi) || [])
        .length;
      if (configRefs > 5) {
        fileChangeCounts[file.path] = configRefs;
      }
    });

    Object.entries(fileChangeCounts).forEach(([file, count]) => {
      if (count > 8) {
        debtItems.push({
          id: `shotgun_surgery_${file}`,
          type: "shotgun_surgery",
          severity: "high",
          file,
          description: `File references configuration ${count} times, may cause shotgun surgery`,
          impact: "Changes to configuration may require changes in many places",
          recommendation:
            "Centralize configuration access through a dedicated service",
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
  private findCircularDependencies(
    dependencyGraph: DependencyGraph,
  ): DependencyEdge[] {
    const circularDeps: DependencyEdge[] = [];
    const visited: { [key: string]: boolean } = {};
    const recursionStack: { [key: string]: boolean } = {};

    // Simple cycle detection (in a real implementation, this would be more sophisticated)
    dependencyGraph.edges.forEach((edge) => {
      // This is a simplified check - in practice, a proper cycle detection algorithm would be used
      const reverseEdge = dependencyGraph.edges.find(
        (e) => e.source === edge.target && e.target === edge.source,
      );

      if (reverseEdge) {
        circularDeps.push(edge);
      }
    });

    return circularDeps;
  }

  /**
   * Calculate architecture score based on patterns, principles, and debt
   * @param patterns - Architecture patterns
   * @param principles - Design principles
   * @param debtItems - Architectural debt items
   * @returns Architecture score (0-100, where higher means better architecture)
   */
  private calculateArchitectureScore(
    patterns: ArchitecturePattern[],
    principles: DesignPrinciple[],
    debtItems: ArchitecturalDebtItem[],
  ): number {
    // Base score
    let score = 70;

    // Add pattern scores (0-15 points)
    const patternScore = patterns.reduce(
      (sum, pattern) => sum + (pattern.qualityScore * pattern.prevalence) / 100,
      0,
    );
    score += Math.min(15, patternScore / 10);

    // Add principle adherence scores (0-10 points)
    const principleScore =
      principles.reduce((sum, principle) => sum + principle.adherence, 0) /
      principles.length;
    score += Math.min(10, principleScore / 10);

    // Subtract debt penalties (0-25 points)
    const debtSeverityWeights = {
      low: 1,
      medium: 3,
      high: 7,
      critical: 15,
    };

    const debtPenalty = debtItems.reduce((total, item) => {
      return total + (debtSeverityWeights[item.severity] || 1);
    }, 0);

    score -= Math.min(25, debtPenalty / 2);

    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate confidence score for the analysis
   * @param files - Array of code files
   * @param dependencyGraph - Dependency graph
   * @returns Confidence score (0-100)
   */
  private calculateConfidenceScore(
    files: CodeFile[],
    dependencyGraph: DependencyGraph,
  ): number {
    // Base confidence
    let confidence = 75;

    // Adjust based on file count
    if (files.length < 10) {
      confidence -= 15; // Lower confidence with fewer files
    } else if (files.length < 30) {
      confidence -= 5; // Slightly lower confidence
    }

    // Adjust based on dependency graph quality
    if (dependencyGraph.nodes.length < 5) {
      confidence -= 10; // Lower confidence with sparse dependency graph
    }

    // Adjust based on code coverage
    const totalLines = files.reduce(
      (total, file) => total + file.content.split("\n").length,
      0,
    );
    if (totalLines < 2000) {
      confidence -= 10; // Lower confidence with less code
    }

    return Math.max(0, Math.min(100, confidence));
  }

  /**
   * Generate analysis summary
   * @param architectureScore - Architecture score
   * @param patterns - Architecture patterns
   * @param principles - Design principles
   * @returns Analysis summary
   */
  private generateAnalysisSummary(
    architectureScore: number,
    patterns: ArchitecturePattern[],
    principles: DesignPrinciple[],
  ): string {
    const architectureLevel =
      architectureScore >= 80
        ? "excellent"
        : architectureScore >= 60
          ? "good"
          : architectureScore >= 40
            ? "moderate"
            : "poor";

    const principleAdherence =
      principles.reduce((sum, p) => sum + p.adherence, 0) / principles.length;

    return (
      `Architecture analysis complete. Overall architecture score: ${architectureScore.toFixed(1)}/100 (${architectureLevel}). ` +
      `Identified ${patterns.length} architecture patterns with an average quality score of ${(patterns.reduce((sum, p) => sum + p.qualityScore, 0) / patterns.length || 0).toFixed(1)}. ` +
      `Design principles show ${principleAdherence.toFixed(1)}% average adherence. ` +
      `The codebase demonstrates ${architectureScore >= 70 ? "strong" : architectureScore >= 40 ? "moderate" : "weak"} architectural quality.`
    );
  }

  /**
   * Validate architecture analysis results
   * @param results - Architecture analysis results
   * @returns Boolean indicating if results are valid
   */
  public validateResults(results: ArchitectureAnalysisResult): boolean {
    try {
      // Validate architecture score
      if (results.architectureScore < 0 || results.architectureScore > 100) {
        return false;
      }

      // Validate confidence score
      if (results.confidenceScore < 0 || results.confidenceScore > 100) {
        return false;
      }

      // Validate architecture patterns
      if (!Array.isArray(results.architecturePatterns)) {
        return false;
      }

      // Validate design principles
      if (!Array.isArray(results.designPrinciples)) {
        return false;
      }

      // Validate architectural debt
      if (!Array.isArray(results.architecturalDebt)) {
        return false;
      }

      // Validate summary
      if (typeof results.analysisSummary !== "string") {
        return false;
      }

      return true;
    } catch (error) {
      logger.error("Failed to validate architecture analysis results", {
        error: error.message,
      });
      return false;
    }
  }
}

export default ArchitectureAnalyzer;
