import { Router } from "express";
import * as categoryController from "../controllers/category-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateCreateCategory,
  validateUpdateCategory,
} from "../validators/category-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];

// Public — storefront browsing
router.get("/", categoryController.listCategories);
router.get("/:idOrSlug", categoryController.getCategory);

// Admin — catalog management, same tier as products/recipes
router.post("/", ...isAnyAdmin, ...validateCreateCategory, categoryController.createCategory);
router.put(
  "/:id",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateUpdateCategory,
  categoryController.updateCategory,
);
router.delete("/:id", ...isAnyAdmin, ...validateIdParam, categoryController.deleteCategory);

export default router;