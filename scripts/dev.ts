#!/usr/bin/env bun
import { fileURLToPath } from "url";
import { join } from "path";
import type { Subprocess } from "bun";

interface ServiceConfig {
  name: string;
  cwd: string;
  script: "dev" | "start" | "preview";
  env?: Record<string, string>;
}

const args = Bun.argv.slice(2);
const runProd =
  args.includes("--prod") ||
  args.includes("--start") ||
  args.some((arg: string) => arg.startsWith("--mode=prod"));
const backendOnly = args.includes("--backend-only");
const frontendOnly = args.includes("--frontend-only");
const scriptName: "dev" | "start" = runProd ? "start" : "dev";

const rootDir = fileURLToPath(new URL("..", import.meta.url));

const backendServices: Omit<ServiceConfig, "script">[] = [
  {
    name: "api-gateway",
    cwd: "backend/api-gateway",
    env: { PORT: process.env.API_GATEWAY_PORT ?? "3000" },
  },
  { name: "analysis-service", cwd: "backend/analysis-service" },
  { name: "integration-service", cwd: "backend/integration-service" },
  { name: "billing-service", cwd: "backend/billing-service" },
  { name: "notification-service", cwd: "backend/notification-service" },
  { name: "ml-service", cwd: "backend/ml-service" },
  { name: "queue-workers", cwd: "backend/queue-workers" },
];

const frontendServices: Omit<ServiceConfig, "script">[] = [
  {
    name: "devauth-frontend",
    cwd: "devauth-frontend",
    env: { VITE_PORT: process.env.FRONTEND_PORT ?? "5173" },
  },
];

const selectedBackends = frontendOnly ? [] : backendServices;
const selectedFrontends = backendOnly ? [] : frontendServices;

const frontendScript: ServiceConfig["script"] = runProd ? "preview" : "dev";

const services: ServiceConfig[] = [
  ...selectedBackends.map((service) => ({ ...service, script: scriptName })),
  ...selectedFrontends.map((service) => ({
    ...service,
    script: frontendScript,
  })),
];

if (services.length === 0) {
  console.log(
    "Nothing to run. Use --backend-only or --frontend-only to limit, but not both.",
  );
  process.exit(0);
}

type RunningService = { service: ServiceConfig; proc: Subprocess };

const processes: RunningService[] = services.map((service) =>
  startService(service),
);
let shuttingDown = false;

function startService(service: ServiceConfig): RunningService {
  const serviceDir = join(rootDir, service.cwd);
  console.log(`▶️  starting ${service.name} (${service.script})`);

  const proc = Bun.spawn(["bun", "run", service.script], {
    cwd: serviceDir,
    stdout: "inherit",
    stderr: "inherit",
    env: {
      ...process.env,
      ...service.env,
    },
  });

  proc.exited.then((code: number) => {
    if (shuttingDown) {
      return;
    }

    if (code !== 0) {
      console.error(`❌ ${service.name} exited with code ${code}`);
      shutdown(code);
    } else {
      console.log(`✅ ${service.name} completed`);
      shutdown(0);
    }
  });

  return { service, proc };
}

async function shutdown(exitCode: number) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log("⏹  shutting down services...");

  for (const { service, proc } of processes) {
    if (!proc.killed) {
      console.log(`↩️  stopping ${service.name}`);
      proc.kill("SIGTERM");
    }
  }

  await Promise.all(processes.map(({ proc }) => proc.exited));
  process.exit(exitCode);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

await Promise.all(processes.map(({ proc }) => proc.exited));
if (!shuttingDown) {
  await shutdown(0);
}
