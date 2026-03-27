import express from "express";
import cors from "cors";
import helmet from "helmet";
import { ApolloServer } from "apollo-server-express";
import pool, { testConnection } from "./services/database";
import redisClient, {
  connectRedis,
  testRedisConnection,
} from "./services/redis";
import { MigrationService } from "./services/migration";
import authRoutes from "./routes/auth";
import repositoryRoutes from "./routes/repositories";
import analysisRoutes from "./routes/analysis";
import candidateRoutes from "./routes/candidates";
import pipelineRoutes from "./routes/pipelines";
import queueTestRoutes from "./api/queue-test";
import rateLimitTestRoutes from "./api/rate-limit-test";
import { vaultSecretsService } from "./services/vault-secrets";
import { sslCertificateService } from "./services/ssl-certificates";
import {
  apiRateLimit,
  authRateLimit,
  testRateLimit,
} from "./middleware/rate-limit";
import { typeDefs } from "./graphql/schema";
import { resolvers } from "./graphql/resolvers";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Apply rate limiting middleware
app.use("/api/auth", authRateLimit);
app.use("/api", apiRateLimit);
app.use("/api/test", testRateLimit);

// Initialize Vault secrets service
const initializeVault = async () => {
  try {
    await vaultSecretsService.initialize();
    console.log("Vault secrets service initialized");
  } catch (error) {
    console.error("Failed to initialize Vault secrets service:", error);
    // Don't exit here as we can continue with local secrets in development
  }
};

// Initialize SSL certificate service
const initializeSSL = async () => {
  try {
    await sslCertificateService.initialize();
    console.log("SSL certificate service initialized");
  } catch (error) {
    console.error("Failed to initialize SSL certificate service:", error);
    // Don't exit here as we can continue with self-signed certificates in development
  }
};

// Connect to Redis
connectRedis().catch(console.error);

// Run database migrations
const runMigrations = async () => {
  try {
    await MigrationService.runMigrations();
    console.log("Database migrations completed");
  } catch (error) {
    console.error("Failed to run database migrations:", error);
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    } else {
      console.warn("Continuing without running migrations (development mode)");
    }
  }
};

// Health check endpoint
app.get("/health", async (req, res) => {
  try {
    const dbConnected = await testConnection();
    const redisConnected = await testRedisConnection();
    res.status(200).json({
      status: "OK",
      service: "api-gateway",
      database: dbConnected ? "connected" : "disconnected",
      redis: redisConnected ? "connected" : "disconnected",
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      service: "api-gateway",
      error: (error as Error).message,
    });
  }
});

// Ready check endpoint
app.get("/ready", async (req, res) => {
  try {
    const dbConnected = await testConnection();
    const redisConnected = await testRedisConnection();

    if (dbConnected && redisConnected) {
      res.status(200).json({
        status: "READY",
        service: "api-gateway",
        database: "connected",
        redis: "connected",
      });
    } else {
      res.status(503).json({
        status: "NOT READY",
        service: "api-gateway",
        database: dbConnected ? "connected" : "disconnected",
        redis: redisConnected ? "connected" : "disconnected",
      });
    }
  } catch (error) {
    res.status(503).json({
      status: "NOT READY",
      service: "api-gateway",
      error: (error as Error).message,
    });
  }
});

// Test database query endpoint
app.get("/db-test", async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT NOW()");
    client.release();
    res.status(200).json({
      status: "OK",
      timestamp: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      error: (error as Error).message,
    });
  }
});

// Test Redis endpoint
app.get("/redis-test", async (req, res) => {
  try {
    await redisClient.set("test-key", "test-value");
    const value = await redisClient.get("test-key");
    await redisClient.del("test-key");

    res.status(200).json({
      status: "OK",
      value: value,
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      error: (error as Error).message,
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/repositories", repositoryRoutes);
app.use("/api/analysis", analysisRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/pipelines", pipelineRoutes);
app.use("/api/test/queue", queueTestRoutes);
app.use("/api/test/rate-limit", rateLimitTestRoutes);

// Initialize Apollo GraphQL server
const startApolloServer = async () => {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: true,
  });

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  console.log(`GraphQL server ready at http://localhost:${PORT}/graphql`);
};

// Initialize services and start server
Promise.all([initializeVault(), initializeSSL(), runMigrations()])
  .then(() => {
    // Start certificate renewal scheduler
    sslCertificateService.startRenewalScheduler();

    // Start Apollo server
    startApolloServer().catch((error) => {
      console.error("Failed to start GraphQL server:", error);
    });

    app.listen(PORT, () => {
      console.log(`API Gateway listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("Shutting down gracefully...");
  await pool.end();
  await redisClient.quit();
  process.exit(0);
});
