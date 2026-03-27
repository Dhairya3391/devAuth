import { Sequelize } from "sequelize";
import { config } from "@devauth/shared-utils";

export const databaseConfig = config.database;
export const databaseUrl = process.env.DATABASE_URL;

const commonOptions = {
  dialect: "postgres" as const,
  logging: false,
  ...(databaseConfig.schema && databaseConfig.schema !== "public"
    ? { define: { schema: databaseConfig.schema } }
    : {}),
  dialectOptions: databaseConfig.ssl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : undefined,
};

export const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, commonOptions)
  : new Sequelize(
      databaseConfig.database,
      databaseConfig.username,
      databaseConfig.password,
      {
        ...commonOptions,
        host: databaseConfig.host,
        port: databaseConfig.port,
      },
    );
