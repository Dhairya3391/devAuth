import { Logger } from "@devauth/shared-utils";
import fs from "fs";
import path from "path";
import { certificateService } from "./certificate";
import LetsEncryptClient from "./lets-encrypt";

// Initialize logger
const logger = Logger.getInstance({ service: "ssl-certificates" });

/**
 * SSL Certificate management service
 * This service integrates certificate management with Let's Encrypt integration
 */
export class SSLCertificateService {
  private static instance: SSLCertificateService;
  private letsEncryptClient: LetsEncryptClient | null;
  private domains: string[];
  private email: string;
  private logger: Logger;
  private isInitialized: boolean;
  private certDir: string;

  private constructor() {
    this.logger = Logger.getInstance({ service: "ssl-certificate-service" });
    this.letsEncryptClient = null;
    this.domains = process.env.CERTIFICATE_DOMAINS
      ? process.env.CERTIFICATE_DOMAINS.split(",")
      : [];
    this.email = process.env.CERTIFICATE_EMAIL || "";
    this.isInitialized = false;
    this.certDir = path.join(__dirname, "../../certs");
  }

  public static getInstance(): SSLCertificateService {
    if (!SSLCertificateService.instance) {
      SSLCertificateService.instance = new SSLCertificateService();
    }
    return SSLCertificateService.instance;
  }

  /**
   * Initialize the SSL certificate service
   * @returns Promise that resolves when initialization is complete
   */
  public async initialize(): Promise<void> {
    try {
      this.logger.info("Initializing SSL certificate service", {
        domains: this.domains,
        email: this.email,
      });

      // Create certificate directory if it doesn't exist
      if (!fs.existsSync(this.certDir)) {
        fs.mkdirSync(this.certDir, { recursive: true });
      }

      // Initialize certificate service
      await certificateService.initialize();

      // If we have domains and email, initialize Let's Encrypt client
      if (this.domains.length > 0 && this.email) {
        await this.initializeLetsEncrypt();
      } else {
        this.logger.warn(
          "Domains or email not provided, will use self-signed certificates",
        );
      }

      this.isInitialized = true;
      this.logger.info("SSL certificate service initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize SSL certificate service", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Initialize Let's Encrypt client
   */
  private async initializeLetsEncrypt(): Promise<void> {
    try {
      this.logger.info("Initializing Let's Encrypt client", {
        domains: this.domains,
        email: this.email,
      });

      // Create Let's Encrypt client
      this.letsEncryptClient = new LetsEncryptClient({
        accountEmail: this.email,
        isStaging: process.env.NODE_ENV !== "production", // Use staging server in non-production environments
      });

      // Initialize the client
      await this.letsEncryptClient.initialize();

      this.logger.info("Let's Encrypt client initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize Let's Encrypt client", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Request certificates from Let's Encrypt
   * @param challengeType - Type of challenge to use (http-01 or dns-01)
   */
  public async requestCertificates(
    challengeType: "http-01" | "dns-01" = "http-01",
  ): Promise<void> {
    try {
      if (!this.letsEncryptClient) {
        throw new Error("Let's Encrypt client not initialized");
      }

      this.logger.info("Requesting certificates from Let's Encrypt", {
        domains: this.domains,
        challengeType,
      });

      // Request certificate for all domains
      await this.letsEncryptClient.requestCertificate(
        this.domains,
        challengeType,
      );

      this.logger.info("Certificates requested successfully");
    } catch (error) {
      this.logger.error("Failed to request certificates", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Check if certificates need renewal
   * @param daysBeforeExpiry - Number of days before expiry to renew
   * @returns True if certificates need renewal, false otherwise
   */
  public async needsRenewal(daysBeforeExpiry: number = 30): Promise<boolean> {
    try {
      this.logger.info("Checking if certificates need renewal", {
        daysBeforeExpiry,
      });

      // In a real implementation, this would:
      // 1. Parse certificate files
      // 2. Check expiration dates
      // 3. Return true if expiration is within the specified days

      // For now, we'll return false since we're using self-signed certificates in development
      this.logger.warn(
        "Certificate renewal check is not implemented in this development version",
      );

      return false;
    } catch (error) {
      this.logger.error("Failed to check certificate renewal status", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Renew certificates if needed
   */
  public async renewCertificates(): Promise<void> {
    try {
      if (!this.letsEncryptClient) {
        throw new Error("Let's Encrypt client not initialized");
      }

      // Check if renewal is needed
      const shouldRenew = await this.needsRenewal();

      if (shouldRenew) {
        this.logger.info("Renewing certificates");
        await this.requestCertificates("http-01");
      } else {
        this.logger.info("Certificates do not need renewal");
      }
    } catch (error) {
      this.logger.error("Failed to renew certificates", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get certificate paths for HTTPS server
   * @returns Object with certificate file paths
   */
  public getCertificatePaths(): { cert: string; key: string; ca?: string } {
    return certificateService.getCertificatePaths();
  }

  /**
   * Get certificate information
   * @returns Certificate information
   */
  public async getCertificateInfo(): Promise<any> {
    return await certificateService.getCertificateInfo();
  }

  /**
   * Check if certificates exist
   * @returns True if certificates exist, false otherwise
   */
  public certificatesExist(): boolean {
    const certPath = path.join(this.certDir, "cert.pem");
    const keyPath = path.join(this.certDir, "privkey.pem");

    return fs.existsSync(certPath) && fs.existsSync(keyPath);
  }

  /**
   * Check if the service is initialized
   * @returns true if initialized, false otherwise
   */
  public isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Start certificate renewal scheduler
   * This will periodically check for certificates that need renewal
   */
  public startRenewalScheduler(): void {
    if (process.env.NODE_ENV === "production") {
      // Check for renewal every day
      setInterval(
        async () => {
          try {
            await this.renewCertificates();
          } catch (error) {
            this.logger.error("Certificate renewal scheduler failed", {
              error: error.message,
              stack: error.stack,
            });
          }
        },
        24 * 60 * 60 * 1000,
      ); // 24 hours

      this.logger.info("Certificate renewal scheduler started");
    } else {
      this.logger.info(
        "Certificate renewal scheduler disabled in development mode",
      );
    }
  }
}

// Create singleton instance
export const sslCertificateService = SSLCertificateService.getInstance();

// Export for convenience
export default sslCertificateService;
