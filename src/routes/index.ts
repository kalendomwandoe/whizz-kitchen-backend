import { Router } from "express";

import adminAuthRoutes from "./admin-auth-routes.ts";
import customerAuthRoutes from "./customer-auth-routes.ts";
import customerAdminRoutes from "./customer-admin-routes.ts";
import staffAdminRoutes from "./staff-admin-routes.ts";
import categoryRoutes from "./category-routes.ts";
import productRoutes from "./product-routes.ts";
import stockMovementRoutes from "./stock-movement-routes.ts";
import recipeRoutes from "./recipe-routes.ts";
import reviewRoutes from "./review-routes.ts";
import cartRoutes from "./cart-routes.ts";
import pushSubscriptionRoutes from "./push-subscription-routes.ts";
import orderRoutes from "./order-routes.ts";
import analyticsRoutes from "./analytics-routes.ts";
import imageRoutes from "./upload-routes.ts";

const router = Router();

router.use("/admin/auth", adminAuthRoutes);
router.use("/customers/auth", customerAuthRoutes);
router.use("/admin/customers", customerAdminRoutes);
router.use("/admin/staff", staffAdminRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);
router.use("/stock-movements", stockMovementRoutes);
router.use("/recipes", recipeRoutes);
router.use("/reviews", reviewRoutes);
router.use("/cart", cartRoutes);
router.use("/push-subscriptions", pushSubscriptionRoutes);
router.use("/images", imageRoutes);
router.use("/orders", orderRoutes);
router.use("/admin/analytics", analyticsRoutes);


export default router;