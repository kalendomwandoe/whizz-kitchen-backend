import { Router } from "express";
import * as recipeController from "../controllers/recipe-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateCreateRecipe,
  validateUpdateRecipe,
  validateSetPublished,
} from "../validators/recipe-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

// Public
router.get("/", recipeController.listPublic);
router.get("/:idOrSlug", recipeController.getPublic);

// Admin
router.get("/admin/all", ...isAnyAdmin, recipeController.listAdmin);
router.get("/admin/:id", ...isAnyAdmin, ...validateIdParam, recipeController.getAdmin);

router.post("/", ...isAnyAdmin, ...validateCreateRecipe, recipeController.create);
router.put(
  "/:id",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateUpdateRecipe,
  recipeController.update,
);
router.patch(
  "/:id/published",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateSetPublished,
  recipeController.setPublished,
);
router.delete("/:id", ...isAnyAdmin, ...validateIdParam, recipeController.remove);

export default router;