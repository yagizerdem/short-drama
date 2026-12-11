import type { FormErrors } from "./errors.ts";
import { HttpStatusCode } from "./http-status-code.ts";

interface ApiResponseOptions<T> {
  data?: T;
  error?: string;
  formErrors?: Record<string, string[]>;
  httpStatusCode?: HttpStatusCode;
  isSuccess?: boolean;
}

export class ApiResponse<T> {
  public data?: T;
  public error?: string;
  public formErrors?: Record<string, string[]>;
  public httpStatusCode?: HttpStatusCode;
  public isSuccess?: boolean;

  constructor(options: ApiResponseOptions<T>) {
    this.data = options.data;
    this.error = options.error;
    this.formErrors = options.formErrors;
    this.httpStatusCode = options.httpStatusCode;
    this.isSuccess = options.isSuccess;
  }

  static ok<T>(data?: T) {
    return ApiResponse.success(HttpStatusCode.OK, data);
  }

  static created<T>(data?: T) {
    return ApiResponse.success(HttpStatusCode.CREATED, data);
  }

  static accepted<T>(data?: T) {
    return ApiResponse.success(HttpStatusCode.ACCEPTED, data);
  }

  static noContent() {
    return ApiResponse.success<never>(HttpStatusCode.NO_CONTENT);
  }

  static badRequest(error = "Bad request", formErrors?: FormErrors) {
    return ApiResponse.failure(HttpStatusCode.BAD_REQUEST, error, formErrors);
  }

  static unauthorized(error = "Unauthorized") {
    return ApiResponse.failure(HttpStatusCode.UNAUTHORIZED, error);
  }

  static forbidden(error = "Forbidden") {
    return ApiResponse.failure(HttpStatusCode.FORBIDDEN, error);
  }

  static notFound(error = "Not found") {
    return ApiResponse.failure(HttpStatusCode.NOT_FOUND, error);
  }

  static conflict(error = "Conflict") {
    return ApiResponse.failure(HttpStatusCode.CONFLICT, error);
  }

  static unprocessableEntity(error = "Validation failed", formErrors?: FormErrors) {
    return ApiResponse.failure(HttpStatusCode.UNPROCESSABLE_ENTITY, error, formErrors);
  }

  static tooManyRequests(error = "Too many requests") {
    return ApiResponse.failure(HttpStatusCode.TOO_MANY_REQUESTS, error);
  }

  static internalServerError(error = "Internal server error") {
    return ApiResponse.failure(HttpStatusCode.INTERNAL_SERVER_ERROR, error);
  }

  static serviceUnavailable(error = "Service unavailable") {
    return ApiResponse.failure(HttpStatusCode.SERVICE_UNAVAILABLE, error);
  }

  private static success<T>(httpStatusCode: HttpStatusCode, data?: T) {
    return new ApiResponse<T>({ data, httpStatusCode, isSuccess: true });
  }

  private static failure(httpStatusCode: HttpStatusCode, error: string, formErrors?: FormErrors) {
    return new ApiResponse<never>({ error, formErrors, httpStatusCode, isSuccess: false });
  }
}
