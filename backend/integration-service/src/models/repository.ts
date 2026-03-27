import { DataTypes, Model, Sequelize } from "sequelize";
import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "repository-model" });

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

  public static initialize(sequelize: Sequelize): void {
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
          references: {
            model: "candidates",
            key: "id",
          },
        },
        provider: {
          type: DataTypes.STRING(50),
          allowNull: false,
          validate: {
            isIn: [["github", "gitlab", "bitbucket"]],
          },
        },
        providerId: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        name: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        fullName: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        url: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        isPrivate: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        lastAnalyzed: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: "Repository",
        tableName: "repositories",
        timestamps: true,
        indexes: [
          {
            unique: true,
            fields: ["candidateId", "provider", "providerId"],
          },
          {
            fields: ["candidateId"],
          },
          {
            fields: ["provider"],
          },
        ],
      },
    );

    logger.info("Repository model initialized");
  }

  public static associate(models: any): void {
    // Define associations here if needed
    // Repository.belongsTo(models.Candidate, {
    //   foreignKey: 'candidateId',
    //   as: 'candidate',
    // });
  }
}

export default Repository;
