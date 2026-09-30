import { Router } from "express";
import * as staffAdminController from "../controllers/staff-admin-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateCreateStaff,
  validateUpdateStaff,
  validateSetStaffActive,
  validateResetStaffPassword,
} from "../validators/staff-admin-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isOwner = [authenticate, requireAdmin("OWNER")];

router.get("/", ...isOwner, staffAdminController.listStaff);
router.get("/:id", ...isOwner, ...validateIdParam, staffAdminController.getStaffById);
router.post("/", ...isOwner, ...validateCreateStaff, staffAdminController.createStaff);
router.put(
  "/:id",
  ...isOwner,
  ...validateIdParam,
  ...validateUpdateStaff,
  staffAdminController.updateStaff,
);
router.patch(
  "/:id/active",
  ...isOwner,
  ...validateIdParam,
  ...validateSetStaffActive,
  staffAdminController.setStaffActive,
);
router.patch(
  "/:id/reset-password",
  ...isOwner,
  ...validateIdParam,
  ...validateResetStaffPassword,
  staffAdminController.resetStaffPassword,
);

export default router;