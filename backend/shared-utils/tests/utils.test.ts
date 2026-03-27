import { describe, expect, it } from "bun:test";
import { isValidEmail, isValidUUID, maskEmail, maskPhone } from "../src/utils";
import { ValidationError, errorHandler } from "../src/errors";

describe("Utils", () => {
  describe("isValidEmail", () => {
    it("should return true for valid emails", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
      expect(isValidEmail("user.name@domain.co.uk")).toBe(true);
    });

    it("should return false for invalid emails", () => {
      expect(isValidEmail("invalid-email")).toBe(false);
      expect(isValidEmail("test@")).toBe(false);
      expect(isValidEmail("@example.com")).toBe(false);
    });
  });

  describe("isValidUUID", () => {
    it("should return true for valid UUIDs", () => {
      expect(isValidUUID("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    });

    it("should return false for invalid UUIDs", () => {
      expect(isValidUUID("invalid-uuid")).toBe(false);
      expect(isValidUUID("550e8400-e29b-41d4-a716-44665544000")).toBe(false);
    });
  });

  describe("maskEmail", () => {
    it("should mask email addresses", () => {
      expect(maskEmail("test@example.com")).toBe("t***t@example.com");
      expect(maskEmail("a@example.com")).toBe("a***@example.com");
    });
  });

  describe("maskPhone", () => {
    it("should mask phone numbers", () => {
      expect(maskPhone("1234567890")).toBe("******7890");
    });
  });
});

describe("Errors", () => {
  describe("ValidationError", () => {
    it("should create a validation error with correct properties", () => {
      const error = new ValidationError("Invalid input", { field: "email" });
      expect(error.message).toBe("Invalid input");
      expect(error.statusCode).toBe(400);
      expect(error.details).toEqual({ field: "email" });
    });
  });

  describe("errorHandler", () => {
    it("should handle AppError instances", () => {
      const error = new ValidationError("Invalid input");
      const result = errorHandler(error);
      expect(result.message).toBe("Invalid input");
      expect(result.statusCode).toBe(400);
    });

    it("should handle generic errors", () => {
      const error = new Error("Generic error");
      const result = errorHandler(error);
      expect(result.message).toBe("Internal server error");
      expect(result.statusCode).toBe(500);
    });
  });
});
