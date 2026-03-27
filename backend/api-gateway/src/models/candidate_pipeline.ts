import { DataTypes, Model, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export interface CandidatePipelineAttributes {
  id?: string;
  organizationId: string;
  name: string;
  description?: string | null;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class CandidatePipeline
  extends Model<CandidatePipelineAttributes>
  implements CandidatePipelineAttributes
{
  public id!: string;
  public organizationId!: string;
  public name!: string;
  public description!: string | null;
  public createdBy!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initCandidatePipeline = (sequelize: Sequelize) => {
  CandidatePipeline.init(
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
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "created_by",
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
      modelName: "CandidatePipeline",
      tableName: "candidate_pipelines",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
};

// Initialize the model
initCandidatePipeline(sequelize);

export default CandidatePipeline;
