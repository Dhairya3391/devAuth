import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import type { PoolClient } from "pg";
import { config as appConfig } from "@devauth/shared-utils";
import pool from "./database";

export class MigrationService {
  static async runMigrations(): Promise<void> {
    try {
      console.log("Running database migrations...");

      // Test connection first
      const client = await pool.connect();

      try {
        console.log("Database connection successful");

        await this.ensureDatabasePrerequisites(client);

        const migrationsDir = join(__dirname, "../migrations");
        const migrationFiles = readdirSync(migrationsDir)
          .filter((file) => file.endsWith(".sql"))
          .sort();

        for (const file of migrationFiles) {
          console.log(`Running migration ${file}...`);
          const sql = readFileSync(join(migrationsDir, file), "utf8");
          await client.query(sql);
          console.log(`Migration ${file} completed`);
        }

        console.log("All migrations completed successfully");
      } finally {
        client.release();
      }
    } catch (error) {
      console.error("Migration failed:", error);
      throw error;
    }
  }

  private static async ensureDatabasePrerequisites(
    client: PoolClient,
  ): Promise<void> {
    const schema = appConfig.database.schema;
    const schemaIsPublic = !schema || schema === "public";
    const quotedSchema = schemaIsPublic
      ? "public"
      : `"${schema.replace(/"/g, '""')}"`;

    try {
      if (!schemaIsPublic) {
        await client.query(`CREATE SCHEMA IF NOT EXISTS ${quotedSchema};`);
        await client.query(`SET search_path TO ${quotedSchema}, public;`);
      }

      await client.query("CREATE EXTENSION IF NOT EXISTS pgcrypto;");
    } catch (error) {
      console.error("Failed to ensure database prerequisites:", error);
      throw error;
    }
  }

  static async runMigration(fileName: string): Promise<void> {
    try {
      console.log(`Running migration: ${fileName}`);

      const client = await pool.connect();
      const sql = readFileSync(
        join(__dirname, "../migrations", fileName),
        "utf8",
      );
      await client.query(sql);
      client.release();

      console.log(`Migration ${fileName} completed successfully`);
    } catch (error) {
      console.error(`Migration ${fileName} failed:`, error);
      throw error;
    }
  }
}
