import { Router } from "express";
import * as analyticsController from "../controllers/analytics-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import { validateAnalyticsQuery } from "../validators/analytics-validators.ts";

const router = Router();

// Sales figures are for the Owner only.
const isOwner = [authenticate, requireAdmin("OWNER")];

router.get("/", ...isOwner, ...validateAnalyticsQuery, analyticsController.overview);

export default router;