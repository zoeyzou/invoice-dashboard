/**
 * Domain error types
 * These represent business logic errors, not technical errors
 */

export class DomainError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = "DomainError";
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, public readonly field?: string) {
    super(message, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string, identifier?: string) {
    super(
      identifier
        ? `${resource} with id ${identifier} not found`
        : `${resource} not found`,
      "NOT_FOUND"
    );
    this.name = "NotFoundError";
  }
}

export class BusinessRuleError extends DomainError {
  constructor(message: string) {
    super(message, "BUSINESS_RULE_VIOLATION");
    this.name = "BusinessRuleError";
  }
}
