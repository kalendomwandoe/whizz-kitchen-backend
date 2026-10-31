import { Router } from "express";
import * as productController from "../controllers/product-controller.ts";
import { authenticate, requireAdmin } from "../middlewares/auth-middleware.ts";
import {
  validateCreateProduct,
  validateUpdateProduct,
  validateSetActive,
  validateAddVariant,
  validateUpdateVariant,
  validateAddImage,
} from "../validators/product-validators.ts";
import { validateIdParam } from "../validators/shared-validators.ts";

const router = Router();

const isAnyAdmin = [authenticate, requireAdmin()];
const isOwner = [authenticate, requireAdmin("OWNER")];

// Public — storefront
router.get("/", productController.listPublic);

router.get("/:idOrSlug", productController.getPublic);

// Admin — full visibility, including inactive
router.get("/admin/all", ...isAnyAdmin, productController.listAdmin);
router.get("/admin/:id", ...isAnyAdmin, ...validateIdParam, productController.getAdmin);

router.post("/", ...isAnyAdmin, ...validateCreateProduct, productController.create);
router.put(
  "/:id",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateUpdateProduct,
  productController.update,
);
router.patch(
  "/:id/active",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateSetActive,
  productController.setActive,
);


// Delete: owner only. Staff can hide products, but not erase them.
router.get(
  "/:id/deletion-impact",
  ...isOwner,
  ...validateIdParam,
  productController.deletionImpact,
);
router.delete("/:id", ...isOwner, ...validateIdParam, productController.remove);

// Variants
router.post(
  "/:id/variants",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateAddVariant,
  productController.addVariant,
);
router.put(
  "/:id/variants/:variantId",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateUpdateVariant,
  productController.updateVariant,
);
router.patch(
  "/:id/variants/:variantId/active",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateSetActive,
  productController.setVariantActive,
);

// Images
router.post(
  "/:id/variants/:variantId/images",
  ...isAnyAdmin,
  ...validateIdParam,
  ...validateAddImage,
  productController.addImage,
);
router.delete(
  "/:id/variants/:variantId/images/:imageId",
  ...isAnyAdmin,
  ...validateIdParam,
  productController.removeImage,
);

export default router;