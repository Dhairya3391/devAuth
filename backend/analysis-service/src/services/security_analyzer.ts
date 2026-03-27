import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "security-analyzer" });

export interface SecurityVulnerabilityResult {
  securityVulnerabilityScore: number;
  vulnerabilities: Vulnerability[];
  securityMetrics: SecurityMetrics;
  confidenceScore: number;
  analysisSummary: string;
}

export interface Vulnerability {
  id: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  file: string;
  line?: number;
  description: string;
  suggestion: string;
  cvssScore?: number;
  cweId?: string;
}

export interface SecurityMetrics {
  totalVulnerabilities: number;
  criticalVulnerabilities: number;
  highVulnerabilities: number;
  mediumVulnerabilities: number;
  lowVulnerabilities: number;
  totalSecurityIssues: number;
  issuesByCategory: { [key: string]: number };
}

export interface CodeFile {
  path: string;
  content: string;
  language: string;
  size: number;
}

export class SecurityAnalyzer {
  constructor() {}

  /**
   * Analyze security vulnerabilities in code files
   * @param files - Array of code files to analyze
   * @returns Security vulnerability analysis results
   */
  public async analyzeSecurityVulnerabilities(
    files: CodeFile[],
  ): Promise<SecurityVulnerabilityResult> {
    try {
      logger.info("Analyzing security vulnerabilities in code files", {
        fileCount: files.length,
      });

      // Detect vulnerabilities
      const vulnerabilities = await this.detectVulnerabilities(files);

      // Calculate security metrics
      const securityMetrics = this.calculateSecurityMetrics(vulnerabilities);

      // Calculate security vulnerability score
      const securityVulnerabilityScore =
        this.calculateSecurityVulnerabilityScore(securityMetrics);

      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(
        files,
        vulnerabilities,
      );

      // Generate summary
      const analysisSummary = this.generateAnalysisSummary(
        securityMetrics,
        vulnerabilities,
        securityVulnerabilityScore,
      );

      logger.info("Security vulnerability analysis completed successfully", {
        securityVulnerabilityScore,
        vulnerabilityCount: vulnerabilities.length,
      });

      return {
        securityVulnerabilityScore,
        vulnerabilities,
        securityMetrics,
        confidenceScore,
        analysisSummary,
      };
    } catch (error) {
      logger.error("Failed to analyze security vulnerabilities", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Detect security vulnerabilities in code files
   * @param files - Array of code files
   * @returns Array of vulnerabilities
   */
  private async detectVulnerabilities(
    files: CodeFile[],
  ): Promise<Vulnerability[]> {
    const vulnerabilities: Vulnerability[] = [];

    files.forEach((file) => {
      // Detect SQL injection vulnerabilities
      const sqlVulns = this.detectSQLInjection(file);
      vulnerabilities.push(...sqlVulns);

      // Detect XSS vulnerabilities
      const xssVulns = this.detectXSS(file);
      vulnerabilities.push(...xssVulns);

      // Detect insecure deserialization
      const deserializationVulns = this.detectInsecureDeserialization(file);
      vulnerabilities.push(...deserializationVulns);

      // Detect hardcoded credentials
      const credentialVulns = this.detectHardcodedCredentials(file);
      vulnerabilities.push(...credentialVulns);

      // Detect insecure cryptographic practices
      const cryptoVulns = this.detectInsecureCrypto(file);
      vulnerabilities.push(...cryptoVulns);

      // Detect path traversal vulnerabilities
      const pathTraversalVulns = this.detectPathTraversal(file);
      vulnerabilities.push(...pathTraversalVulns);

      // Detect command injection vulnerabilities
      const commandInjectionVulns = this.detectCommandInjection(file);
      vulnerabilities.push(...commandInjectionVulns);

      // Detect other common security issues
      const otherVulns = this.detectOtherSecurityIssues(file);
      vulnerabilities.push(...otherVulns);
    });

    return vulnerabilities;
  }

  /**
   * Detect SQL injection vulnerabilities
   * @param file - Code file to analyze
   * @returns Array of SQL injection vulnerabilities
   */
  private detectSQLInjection(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for common SQL query patterns with concatenation
      const patterns = [
        /select.*\+/, // SQL concatenation
        /update.*\+/, // SQL concatenation
        /insert.*\+/, // SQL concatenation
        /delete.*\+/, // SQL concatenation
        /query.*\+/, // Generic query with concatenation
        /execute.*\+/, // Execute with concatenation
        /sql.*\+/, // SQL with concatenation
        /string.*sql/i, // String with SQL
        /query.*request/i, // Query with user input
        /execute.*param/i, // Execute without proper parametrization
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `sql_injection_${file.path}_${index}`,
            category: "SQL Injection",
            severity: "high",
            file: file.path,
            line: index + 1,
            description: `Potential SQL injection vulnerability detected in: ${line.trim()}`,
            suggestion:
              "Use parameterized queries or prepared statements to prevent SQL injection",
            cweId: "CWE-89",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect XSS vulnerabilities
   * @param file - Code file to analyze
   * @returns Array of XSS vulnerabilities
   */
  private detectXSS(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for common XSS patterns
      const patterns = [
        /innerHTML\s*=/, // Direct HTML injection
        /outerHTML\s*=/, // Direct HTML injection
        /document\.write/, // Document write
        /eval\s*\(/, // Eval function
        new RegExp(String.raw`setTimeout\s*\(["'].*\+.*["']\)`), // setTimeout with string
        new RegExp(String.raw`setInterval\s*\(["'].*\+.*["']\)`), // setInterval with string
        /Function\s*\(/, // Function constructor
        /new Function\s*\(/, // Function constructor
        /\.html\s*\(/, // jQuery HTML
        /\.append\s*\(/, // Append without escaping
        /res\.send\s*\(\s*req/, // Direct response from request
        /response\.write\s*\(\s*req/, // Direct response from request
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `xss_${file.path}_${index}`,
            category: "Cross-Site Scripting (XSS)",
            severity: "high",
            file: file.path,
            line: index + 1,
            description: `Potential XSS vulnerability detected in: ${line.trim()}`,
            suggestion:
              "Sanitize user input before inserting into DOM or use safe APIs",
            cweId: "CWE-79",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect insecure deserialization vulnerabilities
   * @param file - Code file to analyze
   * @returns Array of deserialization vulnerabilities
   */
  private detectInsecureDeserialization(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for deserialization patterns
      const patterns = [
        /JSON\.parse\s*\(/, // JSON parsing
        /pickle\.loads\s*\(/, // Python pickle
        /Marshal\.load\s*\(/, // Ruby Marshal
        /YAML\.load\s*\(/, // YAML load
        /deserialize\s*\(/, // Generic deserialization
        /unserialize\s*\(/, // PHP unserialize
        /from_json\s*\(/, // From JSON
        /ObjectInputStream\.readObject/, // Java deserialization
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `deserialization_${file.path}_${index}`,
            category: "Insecure Deserialization",
            severity: "high",
            file: file.path,
            line: index + 1,
            description: `Potential insecure deserialization in: ${line.trim()}`,
            suggestion:
              "Validate and sanitize data before deserialization; use safe serialization methods",
            cweId: "CWE-502",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect hardcoded credentials
   * @param file - Code file to analyze
   * @returns Array of credential vulnerabilities
   */
  private detectHardcodedCredentials(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for common credential patterns
      const patterns = [
        /password\s*[=:]\s*["'].*["']/i, // Password assignment
        /api_key\s*[=:]\s*["'].*["']/i, // API key
        /secret\s*[=:]\s*["'].*["']/i, // Secret
        /token\s*[=:]\s*["'].*["']/i, // Token
        /key\s*[=:]\s*["'].*["']/i, // Key
        /client_secret\s*[=:]\s*["'].*["']/i, // Client secret
        /access_token\s*[=:]\s*["'].*["']/i, // Access token
        /bearer\s+[a-zA-Z0-9\-_\.]+/i, // Bearer token
        /(http|https):\/\/.*[:@].*/i, // URL with credentials
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `hardcoded_credential_${file.path}_${index}`,
            category: "Hardcoded Credentials",
            severity: "critical",
            file: file.path,
            line: index + 1,
            description: `Potential hardcoded credential in: ${line.trim()}`,
            suggestion:
              "Move credentials to environment variables or secure credential management system",
            cweId: "CWE-798",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect insecure cryptographic practices
   * @param file - Code file to analyze
   * @returns Array of cryptographic vulnerabilities
   */
  private detectInsecureCrypto(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for weak cryptographic patterns
      const patterns = [
        /md5\s*\(/i, // MD5 hash
        /sha1\s*\(/i, // SHA1 hash
        /des\s*\(/i, // DES encryption
        /rc4\s*\(/i, // RC4 encryption
        /ecb\s*\(/i, // ECB mode
        /random\s*\(/, // Non-cryptographic random
        /Math\.random/i, // Math.random
        /rand\s*\(/, // Potential random function
        /weak\s+hash/i, // Weak hash mentioned
        /insecure\s+cipher/i, // Insecure cipher mentioned
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `insecure_crypto_${file.path}_${index}`,
            category: "Insecure Cryptographic Practices",
            severity: "high",
            file: file.path,
            line: index + 1,
            description: `Potential insecure cryptographic practice in: ${line.trim()}`,
            suggestion:
              "Use strong cryptographic algorithms (e.g., SHA-256, AES) with proper key management",
            cweId: "CWE-327",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect path traversal vulnerabilities
   * @param file - Code file to analyze
   * @returns Array of path traversal vulnerabilities
   */
  private detectPathTraversal(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for path manipulation patterns
      const patterns = [
        /file.*\+.*req/i, // File path with request data
        /path.*\+.*req/i, // Path with request data
        /fs\..*.*\+.*req/i, // File system operations with request data
        /readFile.*\+.*req/i, // Read file with request data
        /\/\.\.\//, // Directory traversal pattern
        /\.\.\/\.\.\//, // Multiple directory traversal
        /path\.join.*\+.*req/i, // Path join with request data
        /path\.normalize.*\+.*req/i, // Path normalize with request data
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `path_traversal_${file.path}_${index}`,
            category: "Path Traversal",
            severity: "high",
            file: file.path,
            line: index + 1,
            description: `Potential path traversal vulnerability in: ${line.trim()}`,
            suggestion:
              "Validate and sanitize file paths; use safe path resolution methods",
            cweId: "CWE-22",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect command injection vulnerabilities
   * @param file - Code file to analyze
   * @returns Array of command injection vulnerabilities
   */
  private detectCommandInjection(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for command execution patterns
      const patterns = [
        /exec\s*\(/, // Exec function
        /spawn\s*\(/, // Spawn function
        /execFile\s*\(/, // ExecFile function
        /execSync\s*\(/, // ExecSync function
        /child_process/i, // Child process
        /system\s*\(/, // System call
        /popen\s*\(/, // Pop open
        /shell_exec\s*\(/, // Shell execution
        /passthru\s*\(/, // Pass through
        /`.*\$\{.*\}.*/i, // Template literal with variables
        /system\s+.*req/i, // System call with request data
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `command_injection_${file.path}_${index}`,
            category: "Command Injection",
            severity: "critical",
            file: file.path,
            line: index + 1,
            description: `Potential command injection vulnerability in: ${line.trim()}`,
            suggestion:
              "Sanitize user input before executing system commands; use safe methods for command execution",
            cweId: "CWE-78",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Detect other common security issues
   * @param file - Code file to analyze
   * @returns Array of other security vulnerabilities
   */
  private detectOtherSecurityIssues(file: CodeFile): Vulnerability[] {
    const vulnerabilities: Vulnerability[] = [];
    const lines = file.content.split("\n");

    lines.forEach((line, index) => {
      // Look for other security issues
      const patterns = [
        /debug\s*[=:]/i, // Debug mode enabled
        /console\.log\s*\(/i, // Console logging (may leak info)
        /console\.error\s*\(/i, // Console error logging
        /console\.warn\s*\(/i, // Console warn logging
        /console\.debug\s*\(/i, // Console debug logging
        /unsafe\s+/i, // Unsafe mentioned in code
        /bypass\s+/i, // Bypass mentioned in code
        /skip\s+validation/i, // Validation being skipped
        /allow\s+all/i, // Allowing all origins
        /cors.*true/i, // Permissive CORS
        /trust\s+proxy/i, // Trusting proxy without validation
      ];

      for (const pattern of patterns) {
        if (pattern.test(line)) {
          vulnerabilities.push({
            id: `other_security_${file.path}_${index}`,
            category: "Other Security Issues",
            severity: "medium",
            file: file.path,
            line: index + 1,
            description: `Potential security issue in: ${line.trim()}`,
            suggestion:
              "Review this code for security implications and implement proper security measures",
            cweId: "CWE-16",
          });
        }
      }
    });

    return vulnerabilities;
  }

  /**
   * Calculate security metrics
   * @param vulnerabilities - Array of vulnerabilities
   * @returns Security metrics
   */
  private calculateSecurityMetrics(
    vulnerabilities: Vulnerability[],
  ): SecurityMetrics {
    const metrics: SecurityMetrics = {
      totalVulnerabilities: vulnerabilities.length,
      criticalVulnerabilities: 0,
      highVulnerabilities: 0,
      mediumVulnerabilities: 0,
      lowVulnerabilities: 0,
      totalSecurityIssues: 0,
      issuesByCategory: {},
    };

    vulnerabilities.forEach((vuln) => {
      // Count by severity
      switch (vuln.severity) {
        case "critical":
          metrics.criticalVulnerabilities++;
          break;
        case "high":
          metrics.highVulnerabilities++;
          break;
        case "medium":
          metrics.mediumVulnerabilities++;
          break;
        case "low":
          metrics.lowVulnerabilities++;
          break;
      }

      // Count by category
      metrics.issuesByCategory[vuln.category] =
        (metrics.issuesByCategory[vuln.category] || 0) + 1;
    });

    metrics.totalSecurityIssues =
      metrics.criticalVulnerabilities +
      metrics.highVulnerabilities +
      metrics.mediumVulnerabilities +
      metrics.lowVulnerabilities;

    return metrics;
  }

  /**
   * Calculate security vulnerability score based on metrics
   * @param securityMetrics - Security metrics
   * @returns Security vulnerability score (0-100, where higher means more vulnerabilities)
   */
  private calculateSecurityVulnerabilityScore(
    securityMetrics: SecurityMetrics,
  ): number {
    let score = 0;

    // Critical vulnerabilities have highest impact (0-30 points)
    score += securityMetrics.criticalVulnerabilities * 8;

    // High vulnerabilities have significant impact (0-25 points)
    score += securityMetrics.highVulnerabilities * 5;

    // Medium vulnerabilities have moderate impact (0-20 points)
    score += securityMetrics.mediumVulnerabilities * 2;

    // Low vulnerabilities have minor impact (0-15 points)
    score += securityMetrics.lowVulnerabilities * 0.5;

    // Cap the score at 100
    return Math.min(100, score);
  }

  /**
   * Calculate confidence score for the analysis
   * @param files - Array of code files
   * @param vulnerabilities - Array of vulnerabilities
   * @returns Confidence score (0-100)
   */
  private calculateConfidenceScore(
    files: CodeFile[],
    vulnerabilities: Vulnerability[],
  ): number {
    // Base confidence
    let confidence = 75;

    // Adjust based on file count
    if (files.length < 3) {
      confidence -= 15; // Lower confidence with fewer files
    } else if (files.length < 10) {
      confidence -= 5; // Slightly lower confidence
    }

    // Adjust based on vulnerability count
    if (vulnerabilities.length === 0) {
      confidence -= 10; // Lower confidence if no issues found (might be incomplete analysis)
    }

    // Adjust based on language-specific patterns
    const languages = [...new Set(files.map((f) => f.language))];
    if (languages.length > 3) {
      confidence -= 5; // Lower confidence with more languages (need language-specific analyzers)
    }

    return Math.max(0, Math.min(100, confidence));
  }

  /**
   * Generate analysis summary
   * @param securityMetrics - Security metrics
   * @param vulnerabilities - Array of vulnerabilities
   * @param securityVulnerabilityScore - Security vulnerability score
   * @returns Analysis summary
   */
  private generateAnalysisSummary(
    securityMetrics: SecurityMetrics,
    vulnerabilities: Vulnerability[],
    securityVulnerabilityScore: number,
  ): string {
    const topCategories = Object.entries(securityMetrics.issuesByCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([category, count]) => `${category} (${count})`)
      .join(", ");

    return (
      `Security analysis complete. Found ${securityMetrics.totalVulnerabilities} vulnerabilities: ` +
      `${securityMetrics.criticalVulnerabilities} critical, ` +
      `${securityMetrics.highVulnerabilities} high, ` +
      `${securityMetrics.mediumVulnerabilities} medium, ` +
      `${securityMetrics.lowVulnerabilities} low. ` +
      `Top categories: ${topCategories || "N/A"}. ` +
      `The codebase has ${securityVulnerabilityScore >= 70 ? "high" : securityVulnerabilityScore >= 40 ? "moderate" : "low"} security vulnerability risk.`
    );
  }

  /**
   * Validate security vulnerability analysis results
   * @param results - Security vulnerability analysis results
   * @returns Boolean indicating if results are valid
   */
  public validateResults(results: SecurityVulnerabilityResult): boolean {
    try {
      // Validate security vulnerability score
      if (
        results.securityVulnerabilityScore < 0 ||
        results.securityVulnerabilityScore > 100
      ) {
        return false;
      }

      // Validate confidence score
      if (results.confidenceScore < 0 || results.confidenceScore > 100) {
        return false;
      }

      // Validate vulnerabilities array
      if (!Array.isArray(results.vulnerabilities)) {
        return false;
      }

      // Validate security metrics structure
      if (typeof results.securityMetrics !== "object") {
        return false;
      }

      // Validate summary
      if (typeof results.analysisSummary !== "string") {
        return false;
      }

      return true;
    } catch (error) {
      logger.error(
        "Failed to validate security vulnerability analysis results",
        {
          error: error.message,
        },
      );
      return false;
    }
  }
}

export default SecurityAnalyzer;
