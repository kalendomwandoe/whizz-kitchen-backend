import { Router } from "express";
import * as customerAdminController from "../controllers/customer-admin-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateCreateCustomer,
  validateUpdateCustomer,
} from "../validators/customer-admin-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

router.get("/", ...isAnyAdmin, customerAdminController.listCustomers);
router.get(
  "/:id",
  ...isAnyAdmin,
  ...validateIdParam,
  customerAdminController.getCustomerById,
);
router.post("/", ...isAnyAdmin, ...validateCreateCustomer, customerAdminController.createCustomer);
router.put(
  "/:id",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateUpdateCustomer,
  customerAdminController.updateCustomer,
);
router.post(
  "/:id/trigger-password-reset",
  ...isAnyAdmin,
  ...validateIdParam,
  customerAdminController.triggerCustomerPasswordReset,
);
router.post(
  "/:id/trigger-verification-email",
  ...isAnyAdmin,
  ...validateIdParam,
  customerAdminController.triggerCustomerVerificationEmail,
);
router.patch(
  "/:id/verify-email",
  ...isAnyAdmin,
  ...validateIdParam,
  customerAdminController.markCustomerEmailVerified,
);

export default router;