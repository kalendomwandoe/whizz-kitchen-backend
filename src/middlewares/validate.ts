import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { AppError } from "../utils/error-handler.ts";

export const handleValidation = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];

    if (!firstError) {
      return next(new AppError("Validation failed", 400));
    }

    return next(new AppError(firstError.msg, 400));
  }

  next();
};