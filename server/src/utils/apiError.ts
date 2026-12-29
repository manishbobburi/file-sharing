export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly errors?: FieldError[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    code = 'INTERNAL_ERROR',
    errors?: FieldError[]
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = true;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(
    message: string,
    code = 'BAD_REQUEST',
    errors?: FieldError[]
  ): ApiError {
    return new ApiError(400, message, code, errors);
  }

  static unauthorized(
    message = 'Unauthorized',
    code = 'UNAUTHORIZED'
  ): ApiError {
    return new ApiError(401, message, code);
  }

  static forbidden(message = 'Forbidden', code = 'FORBIDDEN'): ApiError {
    return new ApiError(403, message, code);
  }

  static notFound(message = 'Resource not found', code = 'NOT_FOUND'): ApiError {
    return new ApiError(404, message, code);
  }

  static conflict(message: string, code = 'CONFLICT'): ApiError {
    return new ApiError(409, message, code);
  }

  static gone(message: string, code = 'GONE'): ApiError {
    return new ApiError(410, message, code);
  }

  static payloadTooLarge(
    message: string,
    code = 'PAYLOAD_TOO_LARGE'
  ): ApiError {
    return new ApiError(413, message, code);
  }
}
