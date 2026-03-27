import { createLogger, format, transports } from "winston";

export interface LoggerOptions {
  level?: string;
  silent?: boolean;
  service?: string;
}

export class Logger {
  private static instance: Logger;
  private logger: any;

  private constructor(options: LoggerOptions = {}) {
    this.logger = createLogger({
      level: options.level || process.env.LOG_LEVEL || "info",
      silent: options.silent,
      format: format.combine(
        format.timestamp(),
        format.errors({ stack: true }),
        format.json(),
      ),
      transports: [
        new transports.Console({
          format: format.combine(
            format.colorize(),
            format.printf(({ level, message, timestamp, service, ...meta }) => {
              const serviceTag = service ? `[${service}]` : "";
              return `${timestamp} ${level}: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ""} ${serviceTag}`;
            }),
          ),
        }),
      ],
    });
  }

  public static getInstance(options: LoggerOptions = {}): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(options);
    }
    return Logger.instance;
  }

  public info(message: string, meta?: any): void {
    this.logger.info(message, { ...meta, service: process.env.SERVICE_NAME });
  }

  public warn(message: string, meta?: any): void {
    this.logger.warn(message, { ...meta, service: process.env.SERVICE_NAME });
  }

  public error(message: string, meta?: any): void {
    this.logger.error(message, { ...meta, service: process.env.SERVICE_NAME });
  }

  public debug(message: string, meta?: any): void {
    this.logger.debug(message, { ...meta, service: process.env.SERVICE_NAME });
  }
}
