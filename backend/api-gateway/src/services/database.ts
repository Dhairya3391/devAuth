import { Pool } from "pg";
import { config } from "@devauth/shared-utils";
import { databaseUrl } from "../config/database";
import "../models"; // Import all models to ensure they are initialized
import { test } from "bun:test";
import { spliceStr } from "sequelize/lib/utils";

const dbConfig = config.database;

const basePoolOptions = {
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

const sslOptions = dbConfig.ssl
  ? {
      rejectUnauthorized: false,
    }
  : undefined;

// Create a connection pool
const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl: sslOptions,
      ...basePoolOptions,
    })
  : new Pool({
      host: dbConfig.host,
      port: dbConfig.port,
      database: dbConfig.database,
      user: dbConfig.username,
      password: dbConfig.password || undefined,
      ssl: sslOptions,
      ...basePoolOptions,
    });

if (dbConfig.schema && dbConfig.schema !== "public") {
  const quotedSchema = `"${dbConfig.schema.replace(/"/g, '""')}"`;
  pool.on("connect", async (client) => {
    try {
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${quotedSchema};`);
      await client.query(`SET search_path TO ${quotedSchema}, public;`);
    } catch (error) {
      console.error(
        "Failed to configure search_path for database connection:",
        error,
      );
    }
  });
}
// Test the database connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();
    console.log("Database connection successful");
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  }
};

export default pool;
