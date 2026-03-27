import { DataTypes, Model, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export interface AnalysisResultAttributes {
  id?: string;
  candidateId: string;
  repositoryId?: string | null;
  type?: string | null;
  authenticityScore?: number | null;
  technicalDebtScore?: number | null;
  securityVulnerabilityScore?: number | null;
  collaborationScore?: number | null;
  skillProgression?: object | null;
  aiPatternsDetected?: object | null;
  architecturePatterns?: object | null;
  generatedInterviewQuestions?: object | null;
  analysisSummary?: string | null;
  confidenceScore?: number | null;
  score?: number | null;
  priority?: number | null;
  summary?: string | null;
  details?: object | null;
  authorshipEvidence?: object | null;
  teamDynamics?: object | null;
  currentSkills?: object | null;
  predictedMastery?: object | null;
  status?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class AnalysisResult
  extends Model<AnalysisResultAttributes>
  implements AnalysisResultAttributes
{
  public id!: string;
  public candidateId!: string;
  public repositoryId!: string | null;
  public type!: string | null;
  public authenticityScore!: number | null;
  public technicalDebtScore!: number | null;
  public securityVulnerabilityScore!: number | null;
  public collaborationScore!: number | null;
  public skillProgression!: object | null;
  public aiPatternsDetected!: object | null;
  public architecturePatterns!: object | null;
  public generatedInterviewQuestions!: object | null;
  public analysisSummary!: string | null;
  public confidenceScore!: number | null;
  public score!: number | null;
  public priority!: number | null;
  public summary!: string | null;
  public details!: object | null;
  public authorshipEvidence!: object | null;
  public teamDynamics!: object | null;
  public currentSkills!: object | null;
  public predictedMastery!: object | null;
  public status!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initAnalysisResult = (sequelize: Sequelize) => {
  AnalysisResult.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      candidateId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "candidate_id",
      },
      repositoryId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: "repository_id",
      },
      type: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: "type",
      },
      authenticityScore: {
        type: DataTypes.DECIMAL(5, 2),
        field: "authenticity_score",
      },
      technicalDebtScore: {
        type: DataTypes.DECIMAL(5, 2),
        field: "technical_debt_score",
      },
      securityVulnerabilityScore: {
        type: DataTypes.DECIMAL(5, 2),
        field: "security_vulnerability_score",
      },
      collaborationScore: {
        type: DataTypes.DECIMAL(5, 2),
        field: "collaboration_score",
      },
      skillProgression: {
        type: DataTypes.JSONB,
        field: "skill_progression",
      },
      aiPatternsDetected: {
        type: DataTypes.JSONB,
        field: "ai_patterns_detected",
      },
      architecturePatterns: {
        type: DataTypes.JSONB,
        field: "architecture_patterns",
      },
      generatedInterviewQuestions: {
        type: DataTypes.JSONB,
        field: "generated_interview_questions",
      },
      analysisSummary: {
        type: DataTypes.TEXT,
        field: "analysis_summary",
      },
      confidenceScore: {
        type: DataTypes.DECIMAL(5, 2),
        field: "confidence_score",
      },
      score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        field: "score",
      },
      priority: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: "priority",
      },
      summary: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "summary",
      },
      details: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: "details",
      },
      authorshipEvidence: {
        type: DataTypes.JSONB,
        field: "authorship_evidence",
      },
      teamDynamics: {
        type: DataTypes.JSONB,
        field: "team_dynamics",
      },
      currentSkills: {
        type: DataTypes.JSONB,
        field: "current_skills",
      },
      predictedMastery: {
        type: DataTypes.JSONB,
        field: "predicted_mastery",
      },
      status: {
        type: DataTypes.STRING(50),
        defaultValue: "completed",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
      },
    },
    {
      sequelize,
      modelName: "AnalysisResult",
      tableName: "analysis_results",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
};

// Initialize the model
initAnalysisResult(sequelize);

export default AnalysisResult;
