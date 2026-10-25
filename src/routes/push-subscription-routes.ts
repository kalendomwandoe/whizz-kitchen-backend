import { Router } from "express";
import * as pushController from "../controllers/push-subscription-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateSubscribe,
  validateUnsubscribe,
} from "../validators/push-subscription-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

router.post("/subscribe", ...isAnyAdmin, ...validateSubscribe, pushController.subscribe);
router.get("/", ...isAnyAdmin, pushController.listMine);
router.delete("/unsubscribe", ...isAnyAdmin, ...validateUnsubscribe, pushController.unsubscribe);
router.post("/test", ...isAnyAdmin, pushController.sendTest);
router.get("/public-key", ...isAnyAdmin, pushController.publicKey);

export default router;