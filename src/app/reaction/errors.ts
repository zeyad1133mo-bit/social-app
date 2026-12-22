import { AppError } from "../../lib/error/app-error";

export const reactionNotFound = new AppError('Reaction not found', 404);
export const invalidReactionType = new AppError('Invalid reaction type', 400);
export const invalidReactionTarget = new AppError('Invalid reaction target', 400);
