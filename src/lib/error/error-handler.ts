import mongoose from 'mongoose';
import { AppError } from './app-error';
import { Request, Response, NextFunction } from 'express';

function toAppError(err: unknown): AppError {
    if (err instanceof AppError) return err;

    if (err instanceof mongoose.Error.CastError) {
        return new AppError(`Invalid ${err.path}`, 400);
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const message = Object.values(err.errors).map((e) => e.message).join(', ');
        return new AppError(message || 'Validation error', 400);
    }

    if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000) {
        const keys = Object.keys((err as { keyValue?: Record<string, unknown> }).keyValue ?? {});
        return new AppError(keys.length ? `Duplicate value for ${keys.join(', ')}` : 'Duplicate value', 409);
    }

    if (err instanceof Error && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')) {
        return new AppError(err.message, 401);
    }

    if (err instanceof Error) {
        return new AppError(err.message, 500, false);
    }

    return new AppError('Internal Server Error', 500, false);
}

export function globalErrorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
    const appError = toAppError(err);

    if (!appError.isOperational) {
        console.error(err);
    }

    return res.status(appError.statusCode).json({
        success: false,
        message: appError.isOperational ? appError.message : 'Internal Server Error',
    });
}
