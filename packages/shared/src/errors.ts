/** Base class for domain errors that are safe to surface to logs and, with a code, to clients. */
export class DomainError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
}

/** Thrown by integration adapters whose ENV configuration is missing (e.g. Comgate before contract). */
export class NotConfiguredError extends DomainError {
  constructor(integration: string, missing: readonly string[] = []) {
    super(
      'NOT_CONFIGURED',
      `${integration} is not configured${missing.length ? `; missing: ${missing.join(', ')}` : ''}`,
    );
  }
}

export class ValidationError extends DomainError {
  readonly issues: ReadonlyArray<{ path: string; message: string }>;
  constructor(issues: ReadonlyArray<{ path: string; message: string }>) {
    super('VALIDATION', 'Validation failed');
    this.issues = issues;
  }
}
