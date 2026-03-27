export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: any;

  constructor(message: string, statusCode: number, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Authentication required") {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "Insufficient permissions") {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, 404);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = "Rate limit exceeded") {
    super(message, 429);
  }
}

export class InternalError extends AppError {
  constructor(message: string = "Internal server error") {
    super(message, 500);
  }
}

export const errorHandler = (err: Error) => {
  if (err instanceof AppError) {
    return {
      message: err.message,
      statusCode: err.statusCode,
      details: err.details,
      isOperational: err.isOperational,
    };
  }

  // For non-operational errors, return a generic error
  return {
    message: "Internal server error",
    statusCode: 500,
    isOperational: false,
  };
};
