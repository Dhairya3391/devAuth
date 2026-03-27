import { Logger } from "@devauth/shared-utils";
import vaultFactory from "node-vault";

// Initialize logger
const logger = Logger.getInstance({ service: "vault-client" });

/**
 * HashiCorp Vault client
 * This implementation uses the node-vault library
 */
export class VaultClient {
  private vault: any;
  private logger: Logger;

  constructor(vaultUrl: string, vaultToken: string) {
    this.logger = Logger.getInstance({ service: "vault-client" });

    // Initialize the Vault client
    this.vault = vaultFactory({
      endpoint: vaultUrl,
      token: vaultToken,
    });
  }

  /**
   * Read a secret from Vault
   * @param path - The path to the secret
   * @returns The secret data or null if not found
   */
  public async readSecret(path: string): Promise<Record<string, any> | null> {
    try {
      this.logger.info(`Reading secret from Vault path: ${path}`);

      const response = await this.vault.read(path);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to read secret from Vault path ${path}`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Write a secret to Vault
   * @param path - The path to the secret
   * @param data - The secret data to write
   */
  public async writeSecret(
    path: string,
    data: Record<string, any>,
  ): Promise<void> {
    try {
      this.logger.info(`Writing secret to Vault path: ${path}`);

      await this.vault.write(path, data);
      this.logger.info(`Successfully wrote secret to ${path}`);
    } catch (error) {
      this.logger.error(`Failed to write secret to Vault path ${path}`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Delete a secret from Vault
   * @param path - The path to the secret
   */
  public async deleteSecret(path: string): Promise<void> {
    try {
      this.logger.info(`Deleting secret from Vault path: ${path}`);

      await this.vault.delete(path);
      this.logger.info(`Successfully deleted secret from ${path}`);
    } catch (error) {
      this.logger.error(`Failed to delete secret from Vault path ${path}`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * List secrets at a path
   * @param path - The path to list
   * @returns Array of secret names
   */
  public async listSecrets(path: string): Promise<string[]> {
    try {
      this.logger.info(`Listing secrets at Vault path: ${path}`);

      const response = await this.vault.list(path);
      return response.data.keys || [];
    } catch (error) {
      this.logger.error(`Failed to list secrets at Vault path ${path}`, {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Create a new token with specific policies
   * @param policies - Array of policy names
   * @param ttl - Token time-to-live
   * @returns The new token
   */
  public async createToken(policies: string[], ttl?: string): Promise<string> {
    try {
      this.logger.info(
        `Creating new Vault token with policies: ${policies.join(", ")}`,
      );

      const response = await this.vault.tokenCreate({
        policies,
        ttl,
      });

      this.logger.info("Successfully created new Vault token");
      return response.auth.client_token;
    } catch (error) {
      this.logger.error("Failed to create Vault token", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Revoke a token
   * @param token - The token to revoke
   */
  public async revokeToken(token: string): Promise<void> {
    try {
      this.logger.info(`Revoking Vault token`);

      await this.vault.tokenRevoke(token);
      this.logger.info("Successfully revoked Vault token");
    } catch (error) {
      this.logger.error("Failed to revoke Vault token", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Check if Vault is initialized and unsealed
   * @returns Health status
   */
  public async getHealthStatus(): Promise<any> {
    try {
      const response = await this.vault.health();
      return response;
    } catch (error) {
      this.logger.error("Failed to get Vault health status", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get Vault server status
   * @returns Server status
   */
  public async getServerStatus(): Promise<any> {
    try {
      const response = await this.vault.read("sys/seal-status");
      return response;
    } catch (error) {
      this.logger.error("Failed to get Vault server status", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }
}

export default VaultClient;
