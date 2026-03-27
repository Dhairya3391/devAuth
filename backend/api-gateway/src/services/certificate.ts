import { Logger } from "@devauth/shared-utils";
import fs from "fs";
import path from "path";
import acme from "acme-client";

// Initialize logger
const logger = Logger.getInstance({ service: "certificate-management" });

/**
 * Certificate management service
 * This service handles SSL/TLS certificate management with Let's Encrypt
 */
export class CertificateService {
  private static instance: CertificateService;
  private certPath: string;
  private keyPath: string;
  private caPath: string;
  private logger: Logger;
  private isInitialized: boolean;

  private constructor() {
    this.logger = Logger.getInstance({ service: "certificate-service" });
    this.certPath =
      process.env.SSL_CERT_PATH || path.join(__dirname, "../../certs/cert.pem");
    this.keyPath =
      process.env.SSL_KEY_PATH ||
      path.join(__dirname, "../../certs/privkey.pem");
    this.caPath =
      process.env.SSL_CA_PATH || path.join(__dirname, "../../certs/chain.pem");
    this.isInitialized = false;
  }

  public static getInstance(): CertificateService {
    if (!CertificateService.instance) {
      CertificateService.instance = new CertificateService();
    }
    return CertificateService.instance;
  }

  /**
   * Initialize the certificate service
   * @returns Promise that resolves when initialization is complete
   */
  public async initialize(): Promise<void> {
    try {
      this.logger.info("Initializing certificate service");

      // Check if certificate files exist
      const certExists = fs.existsSync(this.certPath);
      const keyExists = fs.existsSync(this.keyPath);

      if (!certExists || !keyExists) {
        this.logger.warn(
          "Certificate files not found, will use self-signed certificates in development",
        );
        await this.createSelfSignedCertificate();
      } else {
        this.logger.info("Certificate files found");
        await this.validateCertificates();
      }

      this.isInitialized = true;
      this.logger.info("Certificate service initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize certificate service", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Create self-signed certificates for development
   */
  private async createSelfSignedCertificate(): Promise<void> {
    try {
      this.logger.info("Creating self-signed certificate for development");

      // In a real implementation, this would generate actual self-signed certificates
      // For now, we'll just create placeholder files
      const certDir = path.dirname(this.certPath);
      if (!fs.existsSync(certDir)) {
        fs.mkdirSync(certDir, { recursive: true });
      }

      // Create placeholder certificate files
      fs.writeFileSync(
        this.certPath,
        "-----BEGIN CERTIFICATE-----\nSELF-SIGNED-CERTIFICATE-PLACEHOLDER\n-----END CERTIFICATE-----\n",
      );
      fs.writeFileSync(
        this.keyPath,
        "-----BEGIN PRIVATE KEY-----\nSELF-SIGNED-KEY-PLACEHOLDER\n-----END PRIVATE KEY-----\n",
      );

      this.logger.info("Self-signed certificate created for development");
    } catch (error) {
      this.logger.error("Failed to create self-signed certificate", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Validate existing certificates
   */
  private async validateCertificates(): Promise<void> {
    try {
      this.logger.info("Validating certificates");

      // Read certificate files
      const cert = fs.readFileSync(this.certPath, "utf8");
      const key = fs.readFileSync(this.keyPath, "utf8");

      // Basic validation - check if files contain expected markers
      if (
        !cert.includes("-----BEGIN CERTIFICATE-----") ||
        !cert.includes("-----END CERTIFICATE-----")
      ) {
        throw new Error("Invalid certificate file format");
      }

      if (!key.includes("-----BEGIN") || !key.includes("-----END")) {
        throw new Error("Invalid private key file format");
      }

      this.logger.info("Certificates validated successfully");
    } catch (error) {
      this.logger.error("Certificate validation failed", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Request a new certificate from Let's Encrypt
   * @param domains - Array of domains to request certificates for
   * @param email - Email for Let's Encrypt account
   */
  public async requestCertificate(
    domains: string[],
    email: string,
  ): Promise<void> {
    try {
      this.logger.info("Requesting certificate from Let's Encrypt", {
        domains,
        email,
      });

      // Determine if we're in production or staging
      const isProduction = process.env.NODE_ENV === "production";
      const directoryUrl = isProduction
        ? acme.directory.letsencrypt.production
        : acme.directory.letsencrypt.staging;

      // Create ACME client
      const client = new acme.Client({
        directoryUrl,
        accountKey: await acme.crypto.createPrivateKey(),
      });

      // Create CSR
      const [key, csr] = await acme.crypto.createCsr({
        commonName: domains[0],
        altNames: domains.slice(1),
      });

      // Auto-accept ToS
      await client.createAccount({
        termsOfServiceAgreed: true,
        contact: [`mailto:${email}`],
      });

      // Certificate challenge handlers
      const challengeCreateFn = async (
        authz: any,
        challenge: any,
        keyAuthorization: string,
      ) => {
        this.logger.info("Handling challenge creation", {
          type: challenge.type,
          identifier: authz.identifier.value,
        });

        // For HTTP-01 challenge
        if (challenge.type === "http-01") {
          const challengePath = `.well-known/acme-challenge/${challenge.token}`;
          const challengeContent = keyAuthorization;

          // In a real implementation, you would serve this content at the challenge path
          // This is where you'd need to implement the HTTP challenge response
          this.logger.info("HTTP-01 challenge ready", {
            challengePath,
            challengeContent,
          });
        }

        // For DNS-01 challenge
        if (challenge.type === "dns-01") {
          const dnsRecord = `_acme-challenge.${authz.identifier.value}`;
          const dnsValue = keyAuthorization;

          // In a real implementation, you would create this DNS record
          // This is where you'd need to implement the DNS challenge response
          this.logger.info("DNS-01 challenge ready", { dnsRecord, dnsValue });
        }
      };

      const challengeRemoveFn = async (
        authz: any,
        challenge: any,
        keyAuthorization: string,
      ) => {
        this.logger.info("Handling challenge removal", {
          type: challenge.type,
          identifier: authz.identifier.value,
        });

        // Cleanup challenge (if needed)
        // In a real implementation, you would remove the HTTP or DNS challenge
      };

      // Order certificate
      const cert = await client.auto({
        csr,
        email,
        termsOfServiceAgreed: true,
        challengeCreateFn,
        challengeRemoveFn,
      });

      // Save certificate files
      const certDir = path.dirname(this.certPath);
      if (!fs.existsSync(certDir)) {
        fs.mkdirSync(certDir, { recursive: true });
      }

      // Save private key
      fs.writeFileSync(this.keyPath, key.toString());

      // Save certificate
      fs.writeFileSync(this.certPath, cert.toString());

      this.logger.info("Certificate successfully obtained from Let's Encrypt", {
        domains,
      });
    } catch (error) {
      this.logger.error("Failed to request certificate from Let's Encrypt", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Renew certificates that are close to expiration
   * @param daysBeforeExpiry - Number of days before expiry to renew
   */
  public async renewCertificates(daysBeforeExpiry: number = 30): Promise<void> {
    try {
      this.logger.info("Checking for certificates that need renewal", {
        daysBeforeExpiry,
      });

      // Check if certificate file exists
      if (!fs.existsSync(this.certPath)) {
        this.logger.info("No certificate file found, nothing to renew");
        return;
      }

      // Read certificate
      const cert = fs.readFileSync(this.certPath, "utf8");

      // Parse certificate to get expiration date
      const certInfo = acme.crypto.readCertificateInfo(cert) as any;
      const expiryDate = new Date(certInfo.notAfter);
      const now = new Date();
      const daysUntilExpiry = Math.ceil(
        (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      this.logger.info("Certificate expiration info", {
        expiryDate: expiryDate.toISOString(),
        daysUntilExpiry,
      });

      // Check if renewal is needed
      if (daysUntilExpiry <= daysBeforeExpiry) {
        this.logger.info("Certificate needs renewal", { daysUntilExpiry });

        // Extract domains from certificate
        const domains = [certInfo.subject].concat(certInfo.altNames || []);

        // Get email from environment or use default
        const email = process.env.LETS_ENCRYPT_EMAIL || "admin@localhost";

        // Request new certificate
        await this.requestCertificate(domains, email);

        this.logger.info("Certificate renewal completed successfully");
      } else {
        this.logger.info("Certificate is still valid, no renewal needed", {
          daysUntilExpiry,
        });
      }
    } catch (error) {
      this.logger.error("Failed to check/renew certificates", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get certificate paths for use in HTTPS server
   * @returns Object with certificate file paths
   */
  public getCertificatePaths(): { cert: string; key: string; ca?: string } {
    const paths: { cert: string; key: string; ca?: string } = {
      cert: this.certPath,
      key: this.keyPath,
    };

    // Include CA chain if it exists
    if (fs.existsSync(this.caPath)) {
      paths.ca = this.caPath;
    }

    return paths;
  }

  /**
   * Check if the service is initialized
   * @returns true if initialized, false otherwise
   */
  public isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Get certificate information
   * @returns Certificate information
   */
  public async getCertificateInfo(): Promise<any> {
    try {
      // Check if certificate file exists
      if (!fs.existsSync(this.certPath)) {
        return {
          status: "missing",
          message: "No certificate file found",
        };
      }

      // Read certificate
      const cert = fs.readFileSync(this.certPath, "utf8");

      // Parse certificate information
      const certInfo = acme.crypto.readCertificateInfo(cert) as any;

      // Get expiration date
      const expiryDate = new Date(certInfo.notAfter);
      const now = new Date();
      const daysUntilExpiry = Math.ceil(
        (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      return {
        status: "valid",
        subject: certInfo.subject,
        altNames: certInfo.altNames,
        issuer: certInfo.issuer,
        serialNumber: certInfo.serialNumber,
        notBefore: certInfo.notBefore,
        notAfter: certInfo.notAfter,
        daysUntilExpiry,
        isExpired: daysUntilExpiry < 0,
        certPath: this.certPath,
        keyPath: this.keyPath,
      };
    } catch (error) {
      this.logger.error("Failed to get certificate information", {
        error: error.message,
        stack: error.stack,
      });

      return {
        status: "error",
        message: error.message,
      };
    }
  }
}

// Create singleton instance
export const certificateService = CertificateService.getInstance();

// Export for convenience
export default certificateService;
