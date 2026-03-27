import { DataTypes, Model, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export interface RepositoryAttributes {
  id?: string;
  candidateId: string;
  provider: string;
  providerId: string;
  name: string;
  fullName: string;
  url: string;
  isPrivate: boolean;
  lastAnalyzed?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Repository
  extends Model<RepositoryAttributes>
  implements RepositoryAttributes
{
  public id!: string;
  public candidateId!: string;
  public provider!: string;
  public providerId!: string;
  public name!: string;
  public fullName!: string;
  public url!: string;
  public isPrivate!: boolean;
  public lastAnalyzed!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initRepository = (sequelize: Sequelize) => {
  Repository.init(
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
      provider: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      providerId: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: "provider_id",
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      fullName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "full_name",
      },
      url: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      isPrivate: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: "is_private",
      },
      lastAnalyzed: {
        type: DataTypes.DATE,
        field: "last_analyzed",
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
      modelName: "Repository",
      tableName: "repositories",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
};

// Initialize the model
initRepository(sequelize);

export default Repository;
