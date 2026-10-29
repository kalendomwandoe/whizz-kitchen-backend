import { Router } from "express";
import * as reviewController from "../controllers/review-controller.ts";
import { authenticate, requireAdmin, requireCustomer } from "../middlewares/auth-middleware.ts";
import {
  validateCreateReview,
  validateEligibility,
  validateSetApproval,
} from "../validators/review-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];
const isCustomer = [authenticate, requireCustomer];

// Public
router.get("/product/:productId", reviewController.listPublic);

// Customers only. Guests get a 401 ("log in"); a logged-in customer with no
// purchase gets a 403 ("buy something first").
router.get("/eligibility", ...isCustomer, ...validateEligibility, reviewController.eligibility);
router.post("/", ...isCustomer, ...validateCreateReview, reviewController.create);

// Admin — moderation
router.get("/admin/all", ...isAnyAdmin, reviewController.listAdmin);
router.patch(
  "/:id/approve",
  ...isAnyAdmin,
  ...validateIdParam,
  reviewController.approve,
);
router.patch(
  "/:id/approval",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateSetApproval,
  reviewController.setApproval,
);
router.delete("/:id", ...isAnyAdmin, ...validateIdParam, reviewController.remove);

export default router;