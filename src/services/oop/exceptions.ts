/**
 * Custom Object-Oriented Exception Hierarchy for FixMate Platform
 */

export class AppException extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;

  constructor(message: string, statusCode = 400, errorCode = 'APP_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class ProviderNotAvailableException extends AppException {
  constructor(message = 'Selected service provider is not available for this time slot.') {
    super(message, 409, 'PROVIDER_NOT_AVAILABLE');
  }
}

export class InvalidBookingException extends AppException {
  constructor(message = 'Booking request contains invalid or incomplete parameters.') {
    super(message, 422, 'INVALID_BOOKING');
  }
}

export class PaymentFailedException extends AppException {
  constructor(message = 'Payment processing failed or transaction was declined.') {
    super(message, 402, 'PAYMENT_FAILED');
  }
}

export class RefundNotEligibleException extends AppException {
  constructor(message = 'Booking is not eligible for a refund under platform policy.') {
    super(message, 400, 'REFUND_NOT_ELIGIBLE');
  }
}

export class InvalidServiceException extends AppException {
  constructor(message = 'The requested service or category does not exist or is inactive.') {
    super(message, 404, 'INVALID_SERVICE');
  }
}

export class UnauthorizedAccessException extends AppException {
  constructor(message = 'You do not have permission to perform this action.') {
    super(message, 403, 'UNAUTHORIZED_ACCESS');
  }
}
