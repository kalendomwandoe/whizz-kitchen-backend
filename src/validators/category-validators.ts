import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateCategory = [
  body("name").isString().notEmpty().withMessage("Name is required"),
  body("slug").optional().isString(),
  body("imageUrl").optional().isURL().withMessage("Image URL must be a valid URL"),
  handleValidation,
];

export const validateUpdateCategory = [
  body("name").optional().isString().notEmpty(),
  body("slug").optional().isString(),
  body("imageUrl").optional({ nullable: true }).isURL().withMessage("Image URL must be a valid URL"),
  handleValidation,
];