import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { validate } from './validate';

// body: replace with the parsed value (defaults applied, unknown keys stripped)
export function validateBody<T>(schema: z.ZodType<T>) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = validate(schema, req.body);
            next();
        } catch (error) {
            next(error);
        }
    };
}

// params: merge the parsed value (express 5 keeps req.params writable)
export function validateParams<T>(schema: z.ZodType<T>) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            Object.assign(req.params, validate(schema, req.params));
            next();
        } catch (error) {
            next(error);
        }
    };
}

// query: express 5 defines req.query as a getter, so validate only
export function validateQuery<T>(schema: z.ZodType<T>) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            validate(schema, req.query);
            next();
        } catch (error) {
            next(error);
        }
    };
}
