// User types
export interface User {
  id: string;
  email: string;
  username?: string;
  firstName: string;
  lastName: string;
  role: "recruiter" | "hiring_manager" | "admin" | "developer";
  status: "active" | "inactive" | "suspended";
  passwordHash?: string;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email: string;
  username?: string;
  firstName: string;
  lastName: string;
  role: "recruiter" | "hiring_manager" | "admin" | "developer";
  password: string;
}

export interface UpdateUserInput {
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  role?: "recruiter" | "hiring_manager" | "admin" | "developer";
  status?: "active" | "inactive" | "suspended";
}

// Organization types
export interface Organization {
  id: string;
  name: string;
  slug: string;
  billingEmail?: string;
  ssoProvider?: "saml" | "oauth" | "ldap";
  ssoConfig?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrganizationInput {
  name: string;
  slug: string;
  billingEmail?: string;
  ssoProvider?: "saml" | "oauth" | "ldap";
  ssoConfig?: Record<string, unknown>;
}

export interface UpdateOrganizationInput {
  name?: string;
  slug?: string;
  billingEmail?: string;
  ssoProvider?: "saml" | "oauth" | "ldap";
  ssoConfig?: Record<string, unknown>;
}

// Organization membership types
export interface OrganizationMembership {
  id: string;
  userId: string;
  organizationId: string;
  role: "admin" | "recruiter" | "hiring_manager" | "developer";
  status: "active" | "pending" | "suspended";
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrganizationMembershipInput {
  userId: string;
  organizationId: string;
  role: "admin" | "recruiter" | "hiring_manager" | "developer";
}

export interface UpdateOrganizationMembershipInput {
  role?: "admin" | "recruiter" | "hiring_manager" | "developer";
  status?: "active" | "pending" | "suspended";
}

// Candidate types
export interface Candidate {
  id: string;
  organizationId: string;
  githubUsername?: string;
  gitlabUsername?: string;
  bitbucketUsername?: string;
  stackoverflowId?: string;
  portfolioUrl?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  status: "active" | "archived" | "opted_out";
  consentGiven: boolean;
  consentTimestamp?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCandidateInput {
  organizationId: string;
  githubUsername?: string;
  gitlabUsername?: string;
  bitbucketUsername?: string;
  stackoverflowId?: string;
  portfolioUrl?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  consentGiven: boolean;
}

export interface UpdateCandidateInput {
  githubUsername?: string;
  gitlabUsername?: string;
  bitbucketUsername?: string;
  stackoverflowId?: string;
  portfolioUrl?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: "active" | "archived" | "opted_out";
  consentGiven?: boolean;
}

// Repository types
export interface Repository {
  id: string;
  candidateId: string;
  provider: "github" | "gitlab" | "bitbucket";
  providerId?: string;
  name: string;
  fullName: string;
  url: string;
  isPrivate: boolean;
  lastAnalyzed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRepositoryInput {
  candidateId: string;
  provider: "github" | "gitlab" | "bitbucket";
  providerId?: string;
  name: string;
  fullName: string;
  url: string;
  isPrivate?: boolean;
}

export interface UpdateRepositoryInput {
  providerId?: string;
  name?: string;
  fullName?: string;
  url?: string;
  isPrivate?: boolean;
  lastAnalyzed?: Date;
}

// Analysis result types
export interface AnalysisResult {
  id: string;
  candidateId: string;
  authenticityScore?: number;
  technicalDebtScore?: number;
  securityVulnerabilityScore?: number;
  collaborationScore?: number;
  skillProgression?: Record<string, unknown>;
  aiPatternsDetected?: Record<string, unknown>;
  architecturePatterns?: Record<string, unknown>;
  generatedInterviewQuestions?: Record<string, unknown>[];
  analysisSummary?: string;
  confidenceScore?: number;
  authorshipEvidence?: Record<string, unknown>;
  teamDynamics?: Record<string, unknown>;
  currentSkills?: Record<string, unknown>;
  predictedMastery?: Record<string, unknown>;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAnalysisResultInput {
  candidateId: string;
  authenticityScore?: number;
  technicalDebtScore?: number;
  securityVulnerabilityScore?: number;
  collaborationScore?: number;
  skillProgression?: Record<string, unknown>;
  aiPatternsDetected?: Record<string, unknown>;
  architecturePatterns?: Record<string, unknown>;
  generatedInterviewQuestions?: Record<string, unknown>[];
  analysisSummary?: string;
  confidenceScore?: number;
  authorshipEvidence?: Record<string, unknown>;
  teamDynamics?: Record<string, unknown>;
  currentSkills?: Record<string, unknown>;
  predictedMastery?: Record<string, unknown>;
  status?: "pending" | "processing" | "completed" | "failed";
}

export interface UpdateAnalysisResultInput {
  authenticityScore?: number;
  technicalDebtScore?: number;
  securityVulnerabilityScore?: number;
  collaborationScore?: number;
  skillProgression?: Record<string, unknown>;
  aiPatternsDetected?: Record<string, unknown>;
  architecturePatterns?: Record<string, unknown>;
  generatedInterviewQuestions?: Record<string, unknown>[];
  analysisSummary?: string;
  confidenceScore?: number;
  authorshipEvidence?: Record<string, unknown>;
  teamDynamics?: Record<string, unknown>;
  currentSkills?: Record<string, unknown>;
  predictedMastery?: Record<string, unknown>;
  status?: "pending" | "processing" | "completed" | "failed";
}

// Pipeline types
export interface CandidatePipeline {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCandidatePipelineInput {
  organizationId: string;
  name: string;
  description?: string;
  createdBy: string;
}

export interface UpdateCandidatePipelineInput {
  name?: string;
  description?: string;
}

export interface PipelineStage {
  id: string;
  pipelineId: string;
  name: string;
  orderIndex: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePipelineStageInput {
  pipelineId: string;
  name: string;
  orderIndex: number;
  description?: string;
}

export interface UpdatePipelineStageInput {
  name?: string;
  orderIndex?: number;
  description?: string;
}

export interface PipelineCandidate {
  id: string;
  pipelineId: string;
  candidateId: string;
  stageId?: string;
  addedBy: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePipelineCandidateInput {
  pipelineId: string;
  candidateId: string;
  stageId?: string;
  addedBy: string;
  notes?: string;
}

export interface UpdatePipelineCandidateInput {
  stageId?: string;
  notes?: string;
}

// Integration types
export interface Integration {
  id: string;
  organizationId: string;
  type:
    | "github"
    | "gitlab"
    | "bitbucket"
    | "greenhouse"
    | "lever"
    | "workday"
    | "bamboohr"
    | "slack"
    | "teams"
    | "hubspot"
    | "salesforce"
    | "linkedin"
    | "indeed";
  name: string;
  config: Record<string, unknown>;
  status: "active" | "inactive" | "error";
  lastSync?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateIntegrationInput {
  organizationId: string;
  type:
    | "github"
    | "gitlab"
    | "bitbucket"
    | "greenhouse"
    | "lever"
    | "workday"
    | "bamboohr"
    | "slack"
    | "teams"
    | "hubspot"
    | "salesforce"
    | "linkedin"
    | "indeed";
  name: string;
  config: Record<string, unknown>;
}

export interface UpdateIntegrationInput {
  type?:
    | "github"
    | "gitlab"
    | "bitbucket"
    | "greenhouse"
    | "lever"
    | "workday"
    | "bamboohr"
    | "slack"
    | "teams"
    | "hubspot"
    | "salesforce"
    | "linkedin"
    | "indeed";
  name?: string;
  config?: Record<string, unknown>;
  status?: "active" | "inactive" | "error";
}

// Payment plan types
export interface PaymentPlan {
  id: string;
  organizationId: string;
  type: "per_scan" | "subscription" | "enterprise";
  tier?: "basic" | "professional" | "enterprise";
  priceCents?: number;
  currency: string;
  scanLimit?: number;
  seatLimit?: number;
  status: "active" | "cancelled" | "suspended";
  startsAt?: Date;
  endsAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentPlanInput {
  organizationId: string;
  type: "per_scan" | "subscription" | "enterprise";
  tier?: "basic" | "professional" | "enterprise";
  priceCents?: number;
  currency?: string;
  scanLimit?: number;
  seatLimit?: number;
  startsAt?: Date;
  endsAt?: Date;
}

export interface UpdatePaymentPlanInput {
  type?: "per_scan" | "subscription" | "enterprise";
  tier?: "basic" | "professional" | "enterprise";
  priceCents?: number;
  currency?: string;
  scanLimit?: number;
  seatLimit?: number;
  status?: "active" | "cancelled" | "suspended";
  startsAt?: Date;
  endsAt?: Date;
}

// Invoice types
export interface Invoice {
  id: string;
  organizationId: string;
  paymentPlanId?: string;
  amountCents: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  issuedAt: Date;
  dueAt?: Date;
  paidAt?: Date;
  stripeInvoiceId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInvoiceInput {
  organizationId: string;
  paymentPlanId?: string;
  amountCents: number;
  currency?: string;
  status?: "pending" | "paid" | "failed" | "refunded";
  dueAt?: Date;
  paidAt?: Date;
  stripeInvoiceId?: string;
}

export interface UpdateInvoiceInput {
  status?: "pending" | "paid" | "failed" | "refunded";
  paidAt?: Date;
  stripeInvoiceId?: string;
}

// Audit log types
export interface AuditLog {
  id: string;
  organizationId: string;
  userId: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface CreateAuditLogInput {
  organizationId: string;
  userId: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

// Authentication types
export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "recruiter" | "hiring_manager" | "admin" | "developer";
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// API response types
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta?: {
    pagination: Pagination;
  };
}

// Queue types
export interface QueueJob<T = any> {
  id: string;
  name: string;
  data: T;
  priority: number;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  updatedAt: Date;
  processedAt?: Date;
  failedAt?: Date;
  errorMessage?: string;
}

export interface QueueJobOptions {
  priority?: number;
  delay?: number;
  attempts?: number;
  backoff?: number | { type: string; delay: number };
}

// Redis types
export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
}

// Database types
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl: boolean;
}

// Service types
export interface ServiceConfig {
  name: string;
  version: string;
  port: number;
  environment: "development" | "staging" | "production";
}

// JWT types
export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

// Rate limiting types
export interface RateLimitConfig {
  windowMs: number;
  max: number;
  message: string;
  standardHeaders: boolean;
  legacyHeaders: boolean;
}
