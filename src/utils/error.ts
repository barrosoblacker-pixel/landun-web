import type { AxiosRequestConfig } from 'axios';

class ResponseError extends Error implements Error {
  readonly name: string;
  code: number | string;

  constructor(message: string, code: number | string, cause?: AxiosRequestConfig) {
    super(message, { cause });
    this.name = 'ResponseError';
    this.code = code;
  }
}

export function createResponseError(params: { message: string; code: number | string; cause?: AxiosRequestConfig }) {
  const error = new ResponseError(params.message, params.code, params.cause);

  error.message = params.message;
  error.code = params.code;
  return error;
}

export function isResponseError(error: unknown): error is ResponseError {
  return error instanceof ResponseError;
}
