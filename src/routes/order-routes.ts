import { Router } from "express";
import * as orderController from "../controllers/order-controller.ts";
import {
  authenticate,
  authenticateOptional,
  requireAdmin,
  requireCustomer,
} from "../middlewares/auth-middleware.ts";
import { resolveCartIdentity } from "../middlewares/cart-identity-middleware.ts";
import {
  validateCheckout,
  validateTrackOrder,
  validateUpdateStatus,
} from "../validators/order-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];
const isCustomer = [authenticate, requireCustomer];

// Checkout — works for both guests and logged-in customers, mirroring Cart.
router.post(
  "/checkout",
  authenticateOptional,
  resolveCartIdentity,
  ...validateCheckout,
  orderController.checkout,
);

// Public — guest order tracking by order number + phone.
router.post("/track", ...validateTrackOrder, orderController.track);

// Customer — own order history.
router.get("/mine", ...isCustomer, orderController.listMine);
router.get("/mine/:id", ...isCustomer, ...validateIdParam, orderController.getMine);

// Admin — full visibility and status management.
router.get("/admin/all", ...isAnyAdmin, orderController.listAdmin);
router.get("/admin/counts", ...isAnyAdmin, orderController.countsAdmin);
router.get("/admin/:id", ...isAnyAdmin, ...validateIdParam, orderController.getAdmin);
router.patch(
  "/admin/:id/status",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateUpdateStatus,
  orderController.updateStatus,
);

export default router;