import { z } from "zod";

// User validation schemas
export const userSchema = z.object({
  id: z.string().uuid().optional(),
  email: z.string().email("Invalid email address"),
  username: z.string().min(3).max(50).optional(),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  role: z.enum(["recruiter", "hiring_manager", "admin", "developer"]),
  status: z.enum(["active", "inactive", "suspended"]).default("active"),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createUserSchema = userSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateUserSchema = userSchema.partial().refine((data) => {
  // At least one field should be provided for update
  return Object.keys(data).length > 0;
});

// Organization validation schemas
export const organizationSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100),
  billingEmail: z.string().email().optional(),
  ssoProvider: z.enum(["saml", "oauth", "ldap"]).optional(),
  ssoConfig: z.record(z.unknown()).optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createOrganizationSchema = organizationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateOrganizationSchema = organizationSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Candidate validation schemas
export const candidateSchema = z.object({
  id: z.string().uuid().optional(),
  organizationId: z.string().uuid(),
  githubUsername: z.string().max(100).optional(),
  gitlabUsername: z.string().max(100).optional(),
  bitbucketUsername: z.string().max(100).optional(),
  stackoverflowId: z.string().max(100).optional(),
  portfolioUrl: z.string().url().optional(),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  status: z.enum(["active", "archived", "opted_out"]).default("active"),
  consentGiven: z.boolean().default(false),
  consentTimestamp: z.date().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createCandidateSchema = candidateSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateCandidateSchema = candidateSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Repository validation schemas
export const repositorySchema = z.object({
  id: z.string().uuid().optional(),
  candidateId: z.string().uuid(),
  provider: z.enum(["github", "gitlab", "bitbucket"]),
  providerId: z.string().max(100).optional(),
  name: z.string().min(1).max(255),
  fullName: z.string().min(1).max(255),
  url: z.string().url(),
  isPrivate: z.boolean().default(false),
  lastAnalyzed: z.date().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createRepositorySchema = repositorySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateRepositorySchema = repositorySchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Analysis result validation schemas
export const analysisResultSchema = z.object({
  id: z.string().uuid().optional(),
  candidateId: z.string().uuid(),
  authenticityScore: z.number().min(0).max(100).optional(),
  technicalDebtScore: z.number().min(0).max(100).optional(),
  securityVulnerabilityScore: z.number().min(0).max(100).optional(),
  collaborationScore: z.number().min(0).max(100).optional(),
  skillProgression: z.record(z.unknown()).optional(),
  aiPatternsDetected: z.record(z.unknown()).optional(),
  architecturePatterns: z.record(z.unknown()).optional(),
  generatedInterviewQuestions: z.array(z.record(z.unknown())).optional(),
  analysisSummary: z.string().optional(),
  confidenceScore: z.number().min(0).max(100).optional(),
  status: z
    .enum(["pending", "processing", "completed", "failed"])
    .default("completed"),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createAnalysisResultSchema = analysisResultSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateAnalysisResultSchema = analysisResultSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Pipeline validation schemas
export const candidatePipelineSchema = z.object({
  id: z.string().uuid().optional(),
  organizationId: z.string().uuid(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  createdBy: z.string().uuid(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createCandidatePipelineSchema = candidatePipelineSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateCandidatePipelineSchema = candidatePipelineSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

export const pipelineStageSchema = z.object({
  id: z.string().uuid().optional(),
  pipelineId: z.string().uuid(),
  name: z.string().min(1).max(100),
  orderIndex: z.number(),
  description: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createPipelineStageSchema = pipelineStageSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updatePipelineStageSchema = pipelineStageSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

export const pipelineCandidateSchema = z.object({
  id: z.string().uuid().optional(),
  pipelineId: z.string().uuid(),
  candidateId: z.string().uuid(),
  stageId: z.string().uuid().optional(),
  addedBy: z.string().uuid(),
  notes: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createPipelineCandidateSchema = pipelineCandidateSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updatePipelineCandidateSchema = pipelineCandidateSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Integration validation schemas
export const integrationSchema = z.object({
  id: z.string().uuid().optional(),
  organizationId: z.string().uuid(),
  type: z.enum([
    "github",
    "gitlab",
    "bitbucket",
    "greenhouse",
    "lever",
    "workday",
    "bamboohr",
    "slack",
    "teams",
    "hubspot",
    "salesforce",
    "linkedin",
    "indeed",
  ]),
  name: z.string().min(1).max(100),
  config: z.record(z.unknown()),
  status: z.enum(["active", "inactive", "error"]).default("active"),
  lastSync: z.date().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createIntegrationSchema = integrationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateIntegrationSchema = integrationSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Payment plan validation schemas
export const paymentPlanSchema = z.object({
  id: z.string().uuid().optional(),
  organizationId: z.string().uuid(),
  type: z.enum(["per_scan", "subscription", "enterprise"]),
  tier: z.enum(["basic", "professional", "enterprise"]).optional(),
  priceCents: z.number().int().nonnegative().optional(),
  currency: z.string().length(3).default("USD"),
  scanLimit: z.number().int().nonnegative().optional(),
  seatLimit: z.number().int().nonnegative().optional(),
  status: z.enum(["active", "cancelled", "suspended"]).default("active"),
  startsAt: z.date().optional(),
  endsAt: z.date().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createPaymentPlanSchema = paymentPlanSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updatePaymentPlanSchema = paymentPlanSchema
  .partial()
  .refine((data) => {
    return Object.keys(data).length > 0;
  });

// Invoice validation schemas
export const invoiceSchema = z.object({
  id: z.string().uuid().optional(),
  organizationId: z.string().uuid(),
  paymentPlanId: z.string().uuid().optional(),
  amountCents: z.number().int().nonnegative(),
  currency: z.string().length(3).default("USD"),
  status: z.enum(["pending", "paid", "failed", "refunded"]).default("pending"),
  issuedAt: z.date().optional(),
  dueAt: z.date().optional(),
  paidAt: z.date().optional(),
  stripeInvoiceId: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createInvoiceSchema = invoiceSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateInvoiceSchema = invoiceSchema.partial().refine((data) => {
  return Object.keys(data).length > 0;
});

// Audit log validation schemas
export const auditLogSchema = z.object({
  id: z.string().uuid().optional(),
  organizationId: z.string().uuid(),
  userId: z.string().uuid(),
  action: z.string().min(1).max(100),
  resourceType: z.string().max(100).optional(),
  resourceId: z.string().uuid().optional(),
  details: z.record(z.unknown()).optional(),
  ipAddress: z.string().max(45).optional(),
  userAgent: z.string().optional(),
  createdAt: z.date().optional(),
});

export const createAuditLogSchema = auditLogSchema.omit({
  id: true,
  createdAt: true,
});

// Authentication validation schemas
export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  role: z.enum(["recruiter", "hiring_manager", "admin", "developer"]),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// API validation schemas
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
});

export const sortSchema = z.object({
  field: z.string(),
  order: z.enum(["asc", "desc"]).default("asc"),
});

// Generic result validation
export const apiResultSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    message: z.string().optional(),
    error: z.string().optional(),
    meta: z.record(z.unknown()).optional(),
  });

// Validation helper function
export const validate = <T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
): z.infer<T> => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `Validation failed: ${result.error.errors.map((e) => e.message).join(", ")}`,
    );
  }
  return result.data;
};
