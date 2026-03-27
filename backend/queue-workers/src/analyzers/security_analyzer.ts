import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "security-analyzer" });

interface FileContent {
  path: string;
  content: string;
  language: string;
  size: number;
}

interface SecurityVulnerability {
  file: string;
  line: number;
  vulnerability: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  remediation: string;
}

interface SecurityResult {
  securityVulnerabilityScore: number;
  analysisSummary: string;
  vulnerabilities: SecurityVulnerability[];
  securityMetrics: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    total: number;
  };
}

export class SecurityAnalyzer {
  /**
   * Analyze security vulnerabilities in code files
   * @param files - Array of file content objects
   * @returns Analysis result with security vulnerability metrics
   */
  static async analyzeSecurityVulnerabilities(
    files: FileContent[],
  ): Promise<SecurityResult> {
    try {
      logger.info("Analyzing security vulnerabilities", {
        fileCount: files.length,
      });

      const vulnerabilities: SecurityVulnerability[] = [];
      const severityCounts = {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      };

      // Process each file
      for (const file of files) {
        const lines = file.content.split("\n");

        // Analyze each line for security issues
        lines.forEach((line, index) => {
          const lineNumber = index + 1;
          const lowerLine = line.toLowerCase();

          // Look for security vulnerabilities
          if (
            lowerLine.includes("password") &&
            (lowerLine.includes("=") || lowerLine.includes(":"))
          ) {
            if (
              lowerLine.includes("hardcoded") ||
              lowerLine.includes("123") ||
              lowerLine.includes("admin")
            ) {
              const vulnerability: SecurityVulnerability = {
                file: file.path,
                line: lineNumber,
                vulnerability: "Hardcoded Password",
                severity: "critical",
                description: "Password is hardcoded in source code",
                remediation:
                  "Use environment variables or a secure configuration management system",
              };
              vulnerabilities.push(vulnerability);
              severityCounts.critical++;
            }
          } else if (
            lowerLine.includes("eval(") &&
            !lowerLine.includes("no-eval")
          ) {
            const vulnerability: SecurityVulnerability = {
              file: file.path,
              line: lineNumber,
              vulnerability: "Use of eval()",
              severity: "high",
              description:
                "Dynamic code execution can lead to code injection vulnerabilities",
              remediation: "Avoid using eval() and use safer alternatives",
            };
            vulnerabilities.push(vulnerability);
            severityCounts.high++;
          } else if (
            lowerLine.includes("document.write") &&
            !lowerLine.includes("safe")
          ) {
            const vulnerability: SecurityVulnerability = {
              file: file.path,
              line: lineNumber,
              vulnerability: "Use of document.write()",
              severity: "medium",
              description: "Can be used for XSS attacks",
              remediation:
                "Use DOM manipulation methods like innerHTML or textContent",
            };
            vulnerabilities.push(vulnerability);
            severityCounts.medium++;
          } else if (lowerLine.includes("<!--") && lowerLine.includes("-->")) {
            const vulnerability: SecurityVulnerability = {
              file: file.path,
              line: lineNumber,
              vulnerability: "HTML Comments",
              severity: "low",
              description: "HTML comments may expose sensitive information",
              remediation:
                "Remove or obfuscate sensitive comments in production code",
            };
            vulnerabilities.push(vulnerability);
            severityCounts.low++;
          } else if (
            lowerLine.includes("console.log") &&
            lowerLine.includes("key")
          ) {
            const vulnerability: SecurityVulnerability = {
              file: file.path,
              line: lineNumber,
              vulnerability: "Logging Sensitive Data",
              severity: "medium",
              description: "API keys or sensitive data may be logged",
              remediation:
                "Remove sensitive data from logs or use proper logging levels",
            };
            vulnerabilities.push(vulnerability);
            severityCounts.medium++;
          } else if (
            lowerLine.includes("unsafe-inline") ||
            lowerLine.includes("unsafe-eval")
          ) {
            const vulnerability: SecurityVulnerability = {
              file: file.path,
              line: lineNumber,
              vulnerability: "Unsafe CSP Policy",
              severity: "high",
              description: "Content Security Policy allows unsafe practices",
              remediation: "Restrict CSP to only necessary sources",
            };
            vulnerabilities.push(vulnerability);
            severityCounts.high++;
          }
        });
      }

      // Calculate security vulnerability score (0-100, lower is better)
      const totalVulnerabilities = vulnerabilities.length;
      const criticalScore = severityCounts.critical * 25;
      const highScore = severityCounts.high * 15;
      const mediumScore = severityCounts.medium * 5;
      const lowScore = severityCounts.low * 1;

      const securityVulnerabilityScore = Math.min(
        100,
        Math.max(
          0,
          (criticalScore + highScore + mediumScore + lowScore) /
            Math.max(1, totalVulnerabilities),
        ),
      );

      const analysisSummary = `Security analysis completed. Found ${totalVulnerabilities} potential vulnerabilities.`;

      const result: SecurityResult = {
        securityVulnerabilityScore,
        analysisSummary,
        vulnerabilities,
        securityMetrics: {
          critical: severityCounts.critical,
          high: severityCounts.high,
          medium: severityCounts.medium,
          low: severityCounts.low,
          total: totalVulnerabilities,
        },
      };

      logger.info("Security analysis completed", {
        securityVulnerabilityScore,
        vulnerabilityCount: totalVulnerabilities,
      });

      return result;
    } catch (error) {
      logger.error("Failed to analyze security vulnerabilities", {
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }
}
