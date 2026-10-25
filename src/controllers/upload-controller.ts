import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import { AppError } from "../utils/error-handler.ts";
import * as uploadHandler from "../handlers/upload-handler.ts";
import { UploadKind } from "../types/upload.ts";

export const upload = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new AppError("Choose a photo to upload", 400);

    const kind = req.params.kind as UploadKind;
    const image = await uploadHandler.uploadImage(req.file, kind);

    res.status(201).json({ success: true, data: image });
  } catch (err) {
    next(err);
  }
};