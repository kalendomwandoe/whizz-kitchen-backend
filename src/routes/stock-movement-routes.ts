import { Router } from "express";
import * as stockMovementController from "../controllers/stock-movement-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import { validateCreateStockMovement } from "../validators/stock-movement-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

router.get("/", ...isAnyAdmin, stockMovementController.list);
router.post(
  "/",
  ...isAnyAdmin,
  ...validateCreateStockMovement,
  stockMovementController.create,
);

export default router;