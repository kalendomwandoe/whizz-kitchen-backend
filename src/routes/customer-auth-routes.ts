import { Router } from "express";
import * as customerAuthController from "../controllers/customer-auth-controller.ts";
import { authenticate, requireCustomer } from "../middlewares/auth-middleware.ts";
import {
  validateRegisterCustomer,
  validateCustomerLogin,
  validateVerifyEmail,
  validateRequestCustomerPasswordReset,
  validateResetCustomerPassword,
  validateUpdateCustomerProfile,
  validateChangeCustomerPassword,
} from "../validators/customer-auth-validators.ts";

const router = Router();

const isCustomer = [authenticate, requireCustomer];

// Public
router.post("/register", ...validateRegisterCustomer, customerAuthController.register);
router.post("/login", ...validateCustomerLogin, customerAuthController.login);
router.post("/verify-email", ...validateVerifyEmail, customerAuthController.verifyEmail);
router.post(
  "/request-password-reset",
  ...validateRequestCustomerPasswordReset,
  customerAuthController.requestPasswordReset,
);
router.post(
  "/reset-password",
  ...validateResetCustomerPassword,
  customerAuthController.resetPassword,
);

// Requires being logged in as this customer
router.get("/profile", ...isCustomer, customerAuthController.getProfile);
router.put(
  "/profile",
  ...isCustomer,
  ...validateUpdateCustomerProfile,
  customerAuthController.updateProfile,
);
router.put(
  "/change-password",
  ...isCustomer,
  ...validateChangeCustomerPassword,
  customerAuthController.changePassword,
);
router.post(
  "/resend-verification",
  ...isCustomer,
  customerAuthController.resendVerificationEmail,
);

export default router;