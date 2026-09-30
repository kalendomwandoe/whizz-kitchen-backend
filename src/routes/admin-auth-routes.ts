import { Router } from "express";
import * as adminAuthController from "../controllers/admin-auth-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateAdminLogin,
  validateRequestAdminPasswordReset,
  validateResetAdminPassword,
  validateUpdateAdminProfile,
  validateChangeAdminPassword,
} from "../validators/admin-auth-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

// Public — no wristband exists yet at this point
router.post("/login", ...validateAdminLogin, adminAuthController.login);
router.post(
  "/request-password-reset",
  ...validateRequestAdminPasswordReset,
  adminAuthController.requestPasswordReset,
);
router.post("/reset-password", ...validateResetAdminPassword, adminAuthController.resetPassword);

// Requires being logged in as some admin — role doesn't matter here
router.get("/profile", ...isAnyAdmin, adminAuthController.getProfile);
router.put(
  "/profile",
  ...isAnyAdmin,
  ...validateUpdateAdminProfile,
  adminAuthController.updateProfile,
);
router.put(
  "/change-password",
  ...isAnyAdmin,
  ...validateChangeAdminPassword,
  adminAuthController.changePassword,
);

export default router;