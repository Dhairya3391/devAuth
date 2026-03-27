import { DataTypes, Model, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export interface PipelineStageAttributes {
  id?: string;
  pipelineId: string;
  name: string;
  orderIndex: number;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class PipelineStage
  extends Model<PipelineStageAttributes>
  implements PipelineStageAttributes
{
  public id!: string;
  public pipelineId!: string;
  public name!: string;
  public orderIndex!: number;
  public description!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initPipelineStage = (sequelize: Sequelize) => {
  PipelineStage.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      pipelineId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "pipeline_id",
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      orderIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "order_index",
      },
      description: {
        type: DataTypes.TEXT,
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
      modelName: "PipelineStage",
      tableName: "pipeline_stages",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
};

// Initialize the model
initPipelineStage(sequelize);

export default PipelineStage;
