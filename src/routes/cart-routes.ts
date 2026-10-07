import { Router } from "express";
import * as cartController from "../controllers/cart-controller.ts";
import { authenticateOptional, requireCustomer, authenticate } from "../middlewares/auth-middleware.ts";
import { resolveCartIdentity } from "../middlewares/cart-identity-middleware.ts";
import { validateAddItem, validateUpdateQuantity } from "../validators/cart-validators.ts";

const router = Router();
const isCustomer=[authenticate, requireCustomer];

// Every cart route runs both of these — resolve who's making the
// request (customer or guest) before anything else can happen.
router.use(authenticateOptional, resolveCartIdentity);

router.get("/", cartController.getCart);
router.post("/items", ...validateAddItem, cartController.addItem);
router.put("/items/:itemId", ...validateUpdateQuantity, cartController.updateItemQuantity);
router.delete("/items/:itemId", cartController.removeItem);
router.delete("/", cartController.clearCart);
router.post("/merge", ...isCustomer, cartController.mergeCart);

export default router;