import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateAddItem = [
  body("variantId").isString().notEmpty().withMessage("variantId is required"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  handleValidation,
];

export const validateUpdateQuantity = [
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  handleValidation,
];