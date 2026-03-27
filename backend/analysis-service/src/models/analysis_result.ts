import { DataTypes, Model, Sequelize } from "sequelize";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "analysis-result-model" });

export interface AnalysisResultAttributes {
  id?: string;
  candidateId: string;
  repositoryId?: string | null;
  type?: string | null;
  authenticityScore?: number | null;
  technicalDebtScore?: number | null;
  securityVulnerabilityScore?: number | null;
  collaborationScore?: number | null;
  skillProgression?: any;
  aiPatternsDetected?: any;
  architecturePatterns?: any;
  generatedInterviewQuestions?: any;
  analysisSummary?: string | null;
  confidenceScore?: number | null;
  score?: number | null;
  priority?: number | null;
  summary?: string | null;
  details?: any;
  status: string;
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
  public skillProgression!: any;
  public aiPatternsDetected!: any;
  public architecturePatterns!: any;
  public generatedInterviewQuestions!: any;
  public analysisSummary!: string | null;
  public confidenceScore!: number | null;
  public score!: number | null;
  public priority!: number | null;
  public summary!: string | null;
  public details!: any;
  public status!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public static initialize(sequelize: Sequelize): void {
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
          references: {
            model: "candidates",
            key: "id",
          },
        },
        repositoryId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: "repository_id",
        },
        type: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        authenticityScore: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: true,
          validate: {
            min: 0,
            max: 100,
          },
        },
        technicalDebtScore: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: true,
          validate: {
            min: 0,
            max: 100,
          },
        },
        securityVulnerabilityScore: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: true,
          validate: {
            min: 0,
            max: 100,
          },
        },
        collaborationScore: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: true,
          validate: {
            min: 0,
            max: 100,
          },
        },
        skillProgression: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        aiPatternsDetected: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        architecturePatterns: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        generatedInterviewQuestions: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        analysisSummary: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        confidenceScore: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: true,
          validate: {
            min: 0,
            max: 100,
          },
        },
        score: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: true,
        },
        priority: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        summary: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        details: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        status: {
          type: DataTypes.STRING(50),
          allowNull: false,
          defaultValue: "pending",
          validate: {
            isIn: [["pending", "processing", "completed", "failed"]],
          },
        },
      },
      {
        sequelize,
        modelName: "AnalysisResult",
        tableName: "analysis_results",
        timestamps: true,
        indexes: [
          {
            fields: ["candidateId"],
          },
          {
            fields: ["createdAt"],
          },
          {
            fields: ["status"],
          },
        ],
      },
    );

    logger.info("AnalysisResult model initialized");
  }

  public static associate(models: any): void {
    // Define associations here if needed
    // AnalysisResult.belongsTo(models.Candidate, {
    //   foreignKey: 'candidateId',
    //   as: 'candidate',
    // });
  }
}

export default AnalysisResult;
