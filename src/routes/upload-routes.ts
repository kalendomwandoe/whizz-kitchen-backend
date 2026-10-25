import { Router } from "express";
import * as uploadController from "../controllers/upload-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import { receiveImage } from "../middlewares/upload-middleware.ts";
import { validateUploadKind } from "../validators/upload-validators.ts";

const router = Router();

// Owner and staff both manage products, recipes and categories.
const isAnyAdmin = [authenticate, requireAdmin()];

// The ORDER matters: check who you are, then check the address is valid,
// and only then accept the file. Strangers never get to send us a photo.
router.post("/:kind", ...isAnyAdmin, ...validateUploadKind, receiveImage, uploadController.upload);

export default router;