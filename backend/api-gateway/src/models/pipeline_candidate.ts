import { DataTypes, Model, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export interface PipelineCandidateAttributes {
  id?: string;
  pipelineId: string;
  candidateId: string;
  stageId?: string | null;
  addedBy: string;
  notes?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class PipelineCandidate
  extends Model<PipelineCandidateAttributes>
  implements PipelineCandidateAttributes
{
  public id!: string;
  public pipelineId!: string;
  public candidateId!: string;
  public stageId!: string | null;
  public addedBy!: string;
  public notes!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initPipelineCandidate = (sequelize: Sequelize) => {
  PipelineCandidate.init(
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
      candidateId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "candidate_id",
      },
      stageId: {
        type: DataTypes.UUID,
        field: "stage_id",
      },
      addedBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "added_by",
      },
      notes: {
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
      modelName: "PipelineCandidate",
      tableName: "pipeline_candidates",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
};

// Initialize the model
initPipelineCandidate(sequelize);

export default PipelineCandidate;
