import { Router } from "express";
import * as reviewController from "../controllers/review-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import { validateCreateReview } from "../validators/review-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

// Public
router.get("/product/:productId", reviewController.listPublic);
router.post("/", ...validateCreateReview, reviewController.create);

// Admin — moderation
router.get("/admin/all", ...isAnyAdmin, reviewController.listAdmin);
router.patch(
  "/:id/approve",
  ...isAnyAdmin,
  ...validateIdParam,
  reviewController.approve,
);
router.delete("/:id", ...isAnyAdmin, ...validateIdParam, reviewController.remove);

export default router;