import pool from "../backend/api-gateway/src/services/database";
import { MigrationService } from "../backend/api-gateway/src/services/migration";

const main = async () => {
  try {
    await MigrationService.runMigrations();
    console.log("Migrations completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end().catch(() => {
      /* ignore errors while closing */
    });
  }
};

await main();
