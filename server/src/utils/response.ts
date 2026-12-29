import { Response } from 'express';
import { PaginatedResult } from '../types/index.js';
import { FieldError } from './apiError.js';

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200
): void {
  res.status(statusCode).json({
    success: true,
    data,
  });
}

export function sendPaginated<T>(
  res: Response,
  params: {
    items: T[];
    page: number;
    limit: number;
    total: number;
  },
  statusCode = 200
): void {
  const totalPages = Math.max(1, Math.ceil(params.total / params.limit));
  const data: PaginatedResult<T> = {
    items: params.items,
    page: params.page,
    limit: params.limit,
    total: params.total,
    totalPages,
  };

  res.status(statusCode).json({
    success: true,
    data,
  });
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  code: string,
  errors?: FieldError[]
): void {
  res.status(statusCode).json({
    success: false,
    message,
    code,
    ...(errors && errors.length > 0 ? { errors } : {}),
  });
}
