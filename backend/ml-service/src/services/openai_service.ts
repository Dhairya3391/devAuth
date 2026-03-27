import OpenAI from "openai";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "openai-service" });

export interface OpenAIAnalysisResult {
  analysisType: string;
  content: string;
  confidence: number;
  tokensUsed: number;
  processingTime: number;
}

export interface CodeAnalysisRequest {
  code: string;
  language: string;
  analysisType: string;
  context?: string;
}

export interface CodeReviewRequest {
  code: string;
  language: string;
  reviewType: "security" | "performance" | "best_practices" | "completeness";
  context?: string;
}

export interface CodeExplanationRequest {
  code: string;
  language: string;
  explanationType: "function" | "class" | "algorithm" | "pattern";
  context?: string;
}

export interface CodeGenerationRequest {
  prompt: string;
  language: string;
  requirements?: string[];
  context?: string;
}

export class OpenAIService {
  private openai: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string = "gpt-4o") {
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
    this.model = model;
  }

  /**
   * Analyze code for various purposes using GPT-4o
   * @param request - Code analysis request
   * @returns Analysis result
   */
  public async analyzeCode(
    request: CodeAnalysisRequest,
  ): Promise<OpenAIAnalysisResult> {
    const startTime = Date.now();

    try {
      logger.info("Analyzing code with GPT-4o", {
        analysisType: request.analysisType,
        language: request.language,
        codeLength: request.code.length,
      });

      const prompt = this.buildAnalysisPrompt(request);

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "You are an expert software engineer and code analyzer. Provide detailed, accurate analysis of code.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      });

      const endTime = Date.now();
      const processingTime = endTime - startTime;
      const tokensUsed = response.usage?.total_tokens || 0;

      logger.info("Code analysis completed successfully", {
        analysisType: request.analysisType,
        tokensUsed,
        processingTime,
      });

      return {
        analysisType: request.analysisType,
        content: response.choices[0].message.content || "",
        confidence: 0.95, // High confidence for GPT-4o
        tokensUsed,
        processingTime,
      };
    } catch (error) {
      logger.error("Failed to analyze code with GPT-4o", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Review code for security, performance, or best practices
   * @param request - Code review request
   * @returns Analysis result
   */
  public async reviewCode(
    request: CodeReviewRequest,
  ): Promise<OpenAIAnalysisResult> {
    const startTime = Date.now();

    try {
      logger.info("Reviewing code with GPT-4o", {
        reviewType: request.reviewType,
        language: request.language,
        codeLength: request.code.length,
      });

      const prompt = this.buildReviewPrompt(request);

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "You are an expert software engineer specializing in code reviews. Identify issues and provide actionable feedback.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
        max_tokens: 1500,
      });

      const endTime = Date.now();
      const processingTime = endTime - startTime;
      const tokensUsed = response.usage?.total_tokens || 0;

      logger.info("Code review completed successfully", {
        reviewType: request.reviewType,
        tokensUsed,
        processingTime,
      });

      return {
        analysisType: `code_review_${request.reviewType}`,
        content: response.choices[0].message.content || "",
        confidence: 0.92, // High confidence for GPT-4o
        tokensUsed,
        processingTime,
      };
    } catch (error) {
      logger.error("Failed to review code with GPT-4o", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Explain code functionality, algorithms, or patterns
   * @param request - Code explanation request
   * @returns Analysis result
   */
  public async explainCode(
    request: CodeExplanationRequest,
  ): Promise<OpenAIAnalysisResult> {
    const startTime = Date.now();

    try {
      logger.info("Explaining code with GPT-4o", {
        explanationType: request.explanationType,
        language: request.language,
        codeLength: request.code.length,
      });

      const prompt = this.buildExplanationPrompt(request);

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "You are an expert software engineer and educator. Explain code concepts clearly and comprehensively.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.4,
        max_tokens: 1200,
      });

      const endTime = Date.now();
      const processingTime = endTime - startTime;
      const tokensUsed = response.usage?.total_tokens || 0;

      logger.info("Code explanation completed successfully", {
        explanationType: request.explanationType,
        tokensUsed,
        processingTime,
      });

      return {
        analysisType: `code_explanation_${request.explanationType}`,
        content: response.choices[0].message.content || "",
        confidence: 0.9, // High confidence for GPT-4o
        tokensUsed,
        processingTime,
      };
    } catch (error) {
      logger.error("Failed to explain code with GPT-4o", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Generate code based on requirements
   * @param request - Code generation request
   * @returns Analysis result with generated code
   */
  public async generateCode(
    request: CodeGenerationRequest,
  ): Promise<OpenAIAnalysisResult> {
    const startTime = Date.now();

    try {
      logger.info("Generating code with GPT-4o", {
        language: request.language,
        promptLength: request.prompt.length,
      });

      const prompt = this.buildGenerationPrompt(request);

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "You are an expert software engineer. Generate clean, efficient, well-documented code that follows best practices.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 2000,
      });

      const endTime = Date.now();
      const processingTime = endTime - startTime;
      const tokensUsed = response.usage?.total_tokens || 0;

      logger.info("Code generation completed successfully", {
        language: request.language,
        tokensUsed,
        processingTime,
      });

      return {
        analysisType: "code_generation",
        content: response.choices[0].message.content || "",
        confidence: 0.85, // Good confidence for generated code
        tokensUsed,
        processingTime,
      };
    } catch (error) {
      logger.error("Failed to generate code with GPT-4o", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Build prompt for code analysis
   * @param request - Code analysis request
   * @returns Formatted prompt
   */
  private buildAnalysisPrompt(request: CodeAnalysisRequest): string {
    return `Analyze the following ${request.language} code for ${request.analysisType}:

Code:
\`\`\`${request.language}
${request.code}
\`\`\`

${request.context ? `Context: ${request.context}\n` : ""}

Please provide:
1. A detailed analysis of the code
2. Key observations about patterns, structure, or quality
3. Any potential issues or areas for improvement
4. A confidence score for your analysis (0-100)

Format your response clearly with headings and bullet points where appropriate.`;
  }

  /**
   * Build prompt for code review
   * @param request - Code review request
   * @returns Formatted prompt
   */
  private buildReviewPrompt(request: CodeReviewRequest): string {
    const reviewTypeDescriptions = {
      security: "security vulnerabilities and potential exploits",
      performance: "performance bottlenecks and optimization opportunities",
      best_practices: "best practices, coding standards, and maintainability",
      completeness: "completeness, error handling, and edge cases",
    };

    return `Review the following ${request.language} code for ${reviewTypeDescriptions[request.reviewType]}:

Code:
\`\`\`${request.language}
${request.code}
\`\`\`

${request.context ? `Context: ${request.context}\n` : ""}

Please provide:
1. A list of identified issues with severity levels (low/medium/high/critical)
2. Specific line numbers or code sections where issues occur
3. Detailed explanations of each issue
4. Concrete suggestions for fixing each issue
5. An overall quality score (0-100)

Format your response with clear sections for each issue, including code snippets where relevant.`;
  }

  /**
   * Build prompt for code explanation
   * @param request - Code explanation request
   * @returns Formatted prompt
   */
  private buildExplanationPrompt(request: CodeExplanationRequest): string {
    const explanationTypeDescriptions = {
      function: "function or method",
      class: "class or object",
      algorithm: "algorithm or logic",
      pattern: "design pattern or architectural concept",
    };

    return `Explain the following ${request.language} code which demonstrates a ${explanationTypeDescriptions[request.explanationType]}:

Code:
\`\`\`${request.language}
${request.code}
\`\`\`

${request.context ? `Context: ${request.context}\n` : ""}

Please provide:
1. A high-level overview of what this code does
2. A detailed breakdown of how it works
3. Key components, variables, or functions and their purposes
4. Any relevant design patterns or algorithms used
5. Examples of how this code might be used
6. Potential limitations or considerations

Format your explanation clearly with appropriate headings and examples.`;
  }

  /**
   * Build prompt for code generation
   * @param request - Code generation request
   * @returns Formatted prompt
   */
  private buildGenerationPrompt(request: CodeGenerationRequest): string {
    return `Generate ${request.language} code based on the following requirements:

Requirements:
${request.prompt}

${
  request.requirements
    ? `Specific requirements:
${request.requirements.map((req) => `- ${req}`).join("\n")}\n`
    : ""
}

${request.context ? `Context: ${request.context}\n` : ""}

Please provide:
1. The complete, well-formatted code implementation
2. Comments explaining key parts of the code
3. Any assumptions you made in the implementation
4. Usage examples or instructions if relevant
5. Potential limitations or considerations

Ensure the code follows ${request.language} best practices and is production-ready.`;
  }

  /**
   * Validate OpenAI analysis result
   * @param result - Analysis result
   * @returns Boolean indicating if result is valid
   */
  public validateResult(result: OpenAIAnalysisResult): boolean {
    try {
      // Validate analysis type
      if (!result.analysisType || typeof result.analysisType !== "string") {
        return false;
      }

      // Validate content
      if (typeof result.content !== "string") {
        return false;
      }

      // Validate confidence
      if (result.confidence < 0 || result.confidence > 1) {
        return false;
      }

      // Validate tokens used
      if (result.tokensUsed < 0) {
        return false;
      }

      // Validate processing time
      if (result.processingTime < 0) {
        return false;
      }

      return true;
    } catch (error) {
      logger.error("Failed to validate OpenAI analysis result", {
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Get model information
   * @returns Model information
   */
  public getModelInfo(): { model: string; provider: string } {
    return {
      model: this.model,
      provider: "OpenAI",
    };
  }
}

export default OpenAIService;
