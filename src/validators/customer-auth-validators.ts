import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateRegisterCustomer = [
  body("name").isString().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("phone").optional().isString(),
  handleValidation,
];

export const validateCustomerLogin = [
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidation,
];

export const validateVerifyEmail = [
  body("token").notEmpty().withMessage("Token is required"),
  handleValidation,
];

export const validateRequestCustomerPasswordReset = [
  body("email").isEmail().withMessage("A valid email is required"),
  handleValidation,
];

export const validateResetCustomerPassword = [
  body("token").notEmpty().withMessage("Token is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  handleValidation,
];

export const validateUpdateCustomerProfile = [
  body("name").optional().isString().notEmpty(),
  body("email").optional().isEmail().withMessage("A valid email is required"),
  body("phone").optional().isString(),
  handleValidation,
];

export const validateChangeCustomerPassword = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  handleValidation,
];