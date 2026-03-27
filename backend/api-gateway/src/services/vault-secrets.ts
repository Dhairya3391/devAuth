import { Logger } from "@devauth/shared-utils";
import { getVaultConfig, validateVaultConfig } from "../config/vault";
import VaultClient from "./vault";
import { secretsService } from "./secrets";

// Initialize logger
const logger = Logger.getInstance({ service: "vault-secrets" });

/**
 * Vault-based secrets management service
 * This service integrates with HashiCorp Vault for secure secret management
 */
export class VaultSecretsService {
  private static instance: VaultSecretsService;
  private vaultClient: VaultClient | null;
  private logger: Logger;
  private isInitialized: boolean;

  private constructor() {
    this.logger = Logger.getInstance({ service: "vault-secrets-service" });
    this.vaultClient = null;
    this.isInitialized = false;
  }

  public static getInstance(): VaultSecretsService {
    if (!VaultSecretsService.instance) {
      VaultSecretsService.instance = new VaultSecretsService();
    }
    return VaultSecretsService.instance;
  }

  /**
   * Initialize the Vault secrets service
   * @returns Promise that resolves when initialization is complete
   */
  public async initialize(): Promise<void> {
    try {
      this.logger.info("Initializing Vault secrets service");

      // Get and validate configuration
      const config = getVaultConfig();
      if (!validateVaultConfig(config)) {
        this.logger.warn(
          "Vault configuration not provided; using local secrets only",
        );
        this.isInitialized = true;
        return;
      }

      // Create Vault client
      this.vaultClient = new VaultClient(config.url, config.token || "");

      // For development, we'll use the local secrets service
      // In production, we would load secrets from Vault
      if (process.env.NODE_ENV !== "production") {
        this.logger.warn("Using local secrets service for development");
        this.isInitialized = true;
        return;
      }

      // Load secrets from Vault
      await this.loadSecretsFromVault();

      this.isInitialized = true;
      this.logger.info("Vault secrets service initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize Vault secrets service", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Load secrets from Vault
   */
  private async loadSecretsFromVault(): Promise<void> {
    if (!this.vaultClient) {
      throw new Error("Vault client not initialized");
    }

    try {
      this.logger.info("Loading secrets from Vault");

      // Define secret paths to load
      const secretPaths = [
        "devauth/database",
        "devauth/redis",
        "devauth/jwt",
        "devauth/external/github",
        "devauth/external/gitlab",
        "devauth/external/bitbucket",
        "devauth/external/stripe",
        "devauth/external/sendgrid",
        "devauth/external/slack",
      ];

      // Load secrets from each path
      for (const path of secretPaths) {
        try {
          const secretData = await this.vaultClient.readSecret(path);
          if (secretData && secretData.data) {
            // Store secrets in local cache
            for (const [key, value] of Object.entries(secretData.data)) {
              secretsService.setSecret(`${path}/${key}`, value as string);
            }
            this.logger.debug(`Loaded secrets from ${path}`);
          }
        } catch (error) {
          this.logger.warn(
            `Failed to load secrets from ${path}: ${error.message}`,
          );
        }
      }

      this.logger.info("Secrets loaded from Vault successfully");
    } catch (error) {
      this.logger.error("Failed to load secrets from Vault", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get a secret by key
   * @param key - The secret key
   * @returns The secret value or undefined if not found
   */
  public getSecret(key: string): string | undefined {
    // In development, use the local secrets service
    if (process.env.NODE_ENV !== "production") {
      return secretsService.getSecret(key);
    }

    // In production, this would retrieve from Vault
    return secretsService.getSecret(key);
  }

  /**
   * Set a secret
   * @param key - The secret key
   * @param value - The secret value
   */
  public async setSecret(key: string, value: string): Promise<void> {
    try {
      // In development, use the local secrets service
      if (process.env.NODE_ENV !== "production") {
        secretsService.setSecret(key, value);
        return;
      }

      // In production, store in Vault
      if (!this.vaultClient) {
        throw new Error("Vault client not initialized");
      }

      // Determine the path based on the key
      const path = this.determineSecretPath(key);

      // Store in Vault
      await this.vaultClient.writeSecret(path, {
        [this.getSecretName(key)]: value,
      });

      // Update local cache
      secretsService.setSecret(key, value);

      this.logger.info(`Secret ${key} stored in Vault at ${path}`);
    } catch (error) {
      this.logger.error(`Failed to store secret ${key} in Vault`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Delete a secret
   * @param key - The secret key
   */
  public async deleteSecret(key: string): Promise<void> {
    try {
      // In development, use the local secrets service
      if (process.env.NODE_ENV !== "production") {
        secretsService.deleteSecret(key);
        return;
      }

      // In production, delete from Vault
      if (!this.vaultClient) {
        throw new Error("Vault client not initialized");
      }

      // Determine the path based on the key
      const path = this.determineSecretPath(key);

      // Delete from Vault
      await this.vaultClient.deleteSecret(path);

      // Update local cache
      secretsService.deleteSecret(key);

      this.logger.info(`Secret ${key} deleted from Vault at ${path}`);
    } catch (error) {
      this.logger.error(`Failed to delete secret ${key} from Vault`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Rotate a secret
   * @param key - The secret key
   * @param newSecret - The new secret value
   */
  public async rotateSecret(key: string, newSecret: string): Promise<void> {
    try {
      this.logger.info(`Rotating secret ${key}`);

      // In development, use the local secrets service
      if (process.env.NODE_ENV !== "production") {
        secretsService.setSecret(key, newSecret);
        this.logger.info(`Secret ${key} rotated in local cache`);
        return;
      }

      // In production, rotate in Vault
      if (!this.vaultClient) {
        throw new Error("Vault client not initialized");
      }

      // Store the new secret in Vault
      await this.setSecret(key, newSecret);

      // Notify any services that might be using this secret
      // This would typically involve some kind of event system
      this.logger.info(`Secret ${key} rotated successfully in Vault`);
    } catch (error) {
      this.logger.error(`Failed to rotate secret ${key}`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Determine the Vault path for a secret key
   * @param key - The secret key
   * @returns The Vault path
   */
  private determineSecretPath(key: string): string {
    if (key.startsWith("DB_")) {
      return "devauth/database";
    } else if (key.startsWith("REDIS_")) {
      return "devauth/redis";
    } else if (key.startsWith("JWT_")) {
      return "devauth/jwt";
    } else if (key.startsWith("GITHUB_")) {
      return "devauth/external/github";
    } else if (key.startsWith("GITLAB_")) {
      return "devauth/external/gitlab";
    } else if (key.startsWith("BITBUCKET_")) {
      return "devauth/external/bitbucket";
    } else if (key.startsWith("STRIPE_")) {
      return "devauth/external/stripe";
    } else if (key.startsWith("SENDGRID_")) {
      return "devauth/external/sendgrid";
    } else if (key.startsWith("SLACK_")) {
      return "devauth/external/slack";
    } else {
      return "devauth/general";
    }
  }

  /**
   * Extract the secret name from a key
   * @param key - The secret key
   * @returns The secret name
   */
  private getSecretName(key: string): string {
    // Remove prefix if present
    if (key.includes("/")) {
      return key.split("/").pop() || key;
    }
    return key;
  }

  /**
   * Check if the service is initialized
   * @returns true if initialized, false otherwise
   */
  public isServiceInitialized(): boolean {
    return this.isInitialized;
  }
}

// Create singleton instance
export const vaultSecretsService = VaultSecretsService.getInstance();

// Export for convenience
export default vaultSecretsService;
