import { DataTypes, Model, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export interface CandidateAttributes {
  id?: string;
  organizationId: string;
  githubUsername?: string | null;
  gitlabUsername?: string | null;
  bitbucketUsername?: string | null;
  stackoverflowId?: string | null;
  portfolioUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  status?: "active" | "archived" | "opted_out";
  consentGiven?: boolean;
  consentTimestamp?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Candidate
  extends Model<CandidateAttributes>
  implements CandidateAttributes
{
  public id!: string;
  public organizationId!: string;
  public githubUsername!: string | null;
  public gitlabUsername!: string | null;
  public bitbucketUsername!: string | null;
  public stackoverflowId!: string | null;
  public portfolioUrl!: string | null;
  public firstName!: string | null;
  public lastName!: string | null;
  public email!: string | null;
  public phone!: string | null;
  public status!: "active" | "archived" | "opted_out";
  public consentGiven!: boolean;
  public consentTimestamp!: Date | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initCandidate = (sequelize: Sequelize) => {
  Candidate.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      organizationId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "organization_id",
      },
      githubUsername: {
        type: DataTypes.STRING(100),
        field: "github_username",
      },
      gitlabUsername: {
        type: DataTypes.STRING(100),
        field: "gitlab_username",
      },
      bitbucketUsername: {
        type: DataTypes.STRING(100),
        field: "bitbucket_username",
      },
      stackoverflowId: {
        type: DataTypes.STRING(100),
        field: "stackoverflow_id",
      },
      portfolioUrl: {
        type: DataTypes.STRING(255),
        field: "portfolio_url",
      },
      firstName: {
        type: DataTypes.STRING(100),
        field: "first_name",
      },
      lastName: {
        type: DataTypes.STRING(100),
        field: "last_name",
      },
      email: {
        type: DataTypes.STRING(255),
      },
      phone: {
        type: DataTypes.STRING(50),
      },
      status: {
        type: DataTypes.STRING(50),
        defaultValue: "active",
      },
      consentGiven: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: "consent_given",
      },
      consentTimestamp: {
        type: DataTypes.DATE,
        field: "consent_timestamp",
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
      modelName: "Candidate",
      tableName: "candidates",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
};

// Initialize the model
initCandidate(sequelize);

export default Candidate;
