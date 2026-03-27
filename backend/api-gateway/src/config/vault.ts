import { Logger } from "@devauth/shared-utils";

// Initialize logger
const logger = Logger.getInstance({ service: "vault-config" });

/**
 * Vault configuration interface
 */
export interface VaultConfig {
  // Vault server URL
  url: string;

  // Authentication method
  authMethod: "token" | "approle" | "kubernetes" | "aws" | "gcp";

  // Authentication credentials
  token?: string;
  roleId?: string;
  secretId?: string;

  // Mount paths
  secretMountPath: string;
  transitMountPath: string;

  // TLS settings
  tlsSkipVerify: boolean;
  tlsServerName?: string;

  // Retry settings
  retryAttempts: number;
  retryDelay: number;

  // Timeout settings
  requestTimeout: number;
}

/**
 * Get Vault configuration from environment variables
 * @returns VaultConfig object
 */
export const getVaultConfig = (): VaultConfig => {
  const config: VaultConfig = {
    url: process.env.VAULT_ADDR || "http://localhost:8200",
    authMethod:
      (process.env.VAULT_AUTH_METHOD as
        | "token"
        | "approle"
        | "kubernetes"
        | "aws"
        | "gcp") || "token",
    secretMountPath: process.env.VAULT_SECRET_MOUNT_PATH || "secret",
    transitMountPath: process.env.VAULT_TRANSIT_MOUNT_PATH || "transit",
    tlsSkipVerify: process.env.VAULT_TLS_SKIP_VERIFY === "true",
    retryAttempts: parseInt(process.env.VAULT_RETRY_ATTEMPTS || "3", 10),
    retryDelay: parseInt(process.env.VAULT_RETRY_DELAY || "1000", 10),
    requestTimeout: parseInt(process.env.VAULT_REQUEST_TIMEOUT || "5000", 10),
  };

  // Set authentication credentials based on method
  switch (config.authMethod) {
    case "token":
      config.token = process.env.VAULT_TOKEN;
      break;
    case "approle":
      config.roleId = process.env.VAULT_ROLE_ID;
      config.secretId = process.env.VAULT_SECRET_ID;
      break;
    case "kubernetes":
      // Kubernetes auth would use service account token
      break;
    case "aws":
      // AWS auth would use IAM credentials
      break;
    case "gcp":
      // GCP auth would use service account credentials
      break;
  }

  // Set TLS server name if provided
  if (process.env.VAULT_TLS_SERVER_NAME) {
    config.tlsServerName = process.env.VAULT_TLS_SERVER_NAME;
  }

  logger.info("Vault configuration loaded", {
    url: config.url,
    authMethod: config.authMethod,
    secretMountPath: config.secretMountPath,
    transitMountPath: config.transitMountPath,
  });

  return config;
};

/**
 * Validate Vault configuration
 * @param config - The configuration to validate
 * @returns true if valid, false otherwise
 */
export const validateVaultConfig = (config: VaultConfig): boolean => {
  if (!config.url) {
    logger.error("VAULT_ADDR is required");
    return false;
  }

  switch (config.authMethod) {
    case "token":
      if (!config.token) {
        logger.error("VAULT_TOKEN is required for token authentication");
        return false;
      }
      break;
    case "approle":
      if (!config.roleId || !config.secretId) {
        logger.error(
          "VAULT_ROLE_ID and VAULT_SECRET_ID are required for AppRole authentication",
        );
        return false;
      }
      break;
    case "kubernetes":
      // Kubernetes auth validation would check for service account token
      break;
    case "aws":
      // AWS auth validation would check for IAM credentials
      break;
    case "gcp":
      // GCP auth validation would check for service account credentials
      break;
  }

  return true;
};

export default getVaultConfig;
