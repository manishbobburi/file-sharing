import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { ApiError, FieldError } from '../utils/apiError.js';

export function validate(schema: AnyZodObject) {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      if (parsed.body !== undefined) {
        req.body = parsed.body;
      }
      if (parsed.params !== undefined) {
        req.params = parsed.params;
      }
      if (parsed.query !== undefined) {
        req.query = parsed.query;
      }

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: FieldError[] = err.errors.map((issue) => ({
          field: issue.path.slice(1).join('.') || 'request',
          message: issue.message,
        }));
        next(
          ApiError.badRequest(
            fieldErrors[0]?.message ?? 'Validation failed',
            'VALIDATION_ERROR',
            fieldErrors
          )
        );
        return;
      }
      next(err);
    }
  };
}
