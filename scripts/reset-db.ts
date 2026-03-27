import { Client } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

const SCHEMA = "public"; // schema to reset

const main = async () => {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }, // Render Postgres requires SSL
    });

    try {
        await client.connect();
        console.log(`💣 Resetting schema "${SCHEMA}" in database...`);

        // Drop the schema completely
        await client.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE;`);
        // Recreate schema
        await client.query(`CREATE SCHEMA ${SCHEMA};`);
        await client.query(`GRANT ALL ON SCHEMA ${SCHEMA} TO PUBLIC;`);

        console.log(`✅ Schema "${SCHEMA}" has been reset successfully.`);
    } catch (error) {
        console.error("❌ Failed to reset schema:", error);
        process.exitCode = 1;
    } finally {
        await client.end().catch(() => {
            // ignore errors on close
        });
    }
};

await main();
