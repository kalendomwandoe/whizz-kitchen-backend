import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateStaff = [
  body("name").isString().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("role").isIn(["OWNER", "STAFF"]).withMessage("Role must be OWNER or STAFF"),
  handleValidation,
];

export const validateUpdateStaff = [
  body("name").optional().isString().notEmpty(),
  body("email").optional().isEmail().withMessage("A valid email is required"),
  body("role").optional().isIn(["OWNER", "STAFF"]).withMessage("Role must be OWNER or STAFF"),
  handleValidation,
];

export const validateSetStaffActive = [
  body("isActive").isBoolean().withMessage("isActive must be true or false"),
  handleValidation,
];

export const validateResetStaffPassword = [
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  handleValidation,
];