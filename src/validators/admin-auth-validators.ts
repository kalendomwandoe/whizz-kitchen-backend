import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateAdminLogin = [
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidation,
];

export const validateRequestAdminPasswordReset = [
  body("email").isEmail().withMessage("A valid email is required"),
  handleValidation,
];

export const validateResetAdminPassword = [
  body("token").notEmpty().withMessage("Token is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  handleValidation,
];

export const validateUpdateAdminProfile = [
  body("name").optional().isString().notEmpty(),
  body("email").optional().isEmail().withMessage("A valid email is required"),
  handleValidation,
];

export const validateChangeAdminPassword = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  handleValidation,
];