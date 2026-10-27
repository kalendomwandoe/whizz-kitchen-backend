import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateProduct = [
  body("name").isString().notEmpty().withMessage("Name is required"),
  body("slug").optional().isString(),
  body("categoryId").optional().isString(),
  body("variants").isArray({ min: 1 }).withMessage("At least one variant is required"),
  body("variants.*.size").isString().notEmpty().withMessage("Variant size is required"),
  body("variants.*.price").isFloat({ min: 0 }).withMessage("Variant price must be a positive number"),
  body("variants.*.stock").optional().isInt({ min: 0 }),
  handleValidation,
];

export const validateUpdateProduct = [
  body("name").optional().isString().notEmpty(),
  body("slug").optional().isString(),
   body("categoryId")
    .optional()
    .custom((value) => value === null || typeof value === "string")
    .withMessage("categoryId must be text, or null to remove the category"),
  handleValidation,
];

export const validateSetActive = [
  body("isActive").isBoolean().withMessage("isActive must be true or false"),
  handleValidation,
];

export const validateAddVariant = [
  body("size").isString().notEmpty().withMessage("Size is required"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("stock").optional().isInt({ min: 0 }),
  handleValidation,
];

export const validateUpdateVariant = [
  body("size").optional().isString().notEmpty(),
  body("price").optional().isFloat({ min: 0 }),
  handleValidation,
];

export const validateAddImage = [
  body("url").isURL().withMessage("A valid image URL is required"),
  body("position").optional().isInt({ min: 0 }),
  body("altText").optional().isString(),
  handleValidation,
];