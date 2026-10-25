import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { AppError } from "../utils/error-handler.ts";

const MAX_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

const imageUpload = multer({
  // Keep the file in memory just long enough to pass it on. Nothing touches the disk.
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new AppError("Only JPEG, JPG, PNG or WebP images are allowed", 400));
  },
}).single("image"); // the form field that holds the photo must be called "image"

// Wraps multer so that its own errors become readable messages for the dashboard.
export const receiveImage = (req: Request, res: Response, next: NextFunction) => {
  imageUpload(req, res, (err: unknown) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new AppError(`That photo is too large. The maximum is ${MAX_MB} MB.`, 413));
      }
      if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return next(new AppError('Send the photo in a form field named "image"', 400));
      }
      return next(new AppError(err.message, 400));
    }

    next(err);
  });
};