import { Router } from "express";
import * as customerAdminController from "../controllers/customer-admin-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateCreateCustomer,
  validateUpdateCustomer,
} from "../validators/customer-admin-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

// Customer contact details are sensitive. Every admin may LOOK, but only the
// Owner may change anything or send anything.
const isAnyAdmin = [authenticate, requireAdmin()];
const isOwner = [authenticate, requireAdmin("OWNER")];

// Read-only: owner and staff
router.get("/", ...isAnyAdmin, customerAdminController.listCustomers);
router.get(
  "/:id",
  ...isAnyAdmin,
  ...validateIdParam,
  customerAdminController.getCustomerById,
);

// Anything that creates, changes or sends: owner only
router.post("/", ...isOwner, ...validateCreateCustomer, customerAdminController.createCustomer);
router.put(
  "/:id",
  ...isOwner,
  ...validateIdParam,
  ...validateUpdateCustomer,
  customerAdminController.updateCustomer,
);
router.post(
  "/:id/trigger-password-reset",
  ...isOwner,
  ...validateIdParam,
  customerAdminController.triggerCustomerPasswordReset,
);
router.post(
  "/:id/trigger-verification-email",
  ...isOwner,
  ...validateIdParam,
  customerAdminController.triggerCustomerVerificationEmail,
);
router.patch(
  "/:id/verify-email",
  ...isOwner,
  ...validateIdParam,
  customerAdminController.markCustomerEmailVerified,
);

export default router;