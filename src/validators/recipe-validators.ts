import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateRecipe = [
  body("title").isString().notEmpty().withMessage("Title is required"),
  body("slug").optional().isString(),
  body("description").optional().isString(),
  body("imageUrl").optional().isURL().withMessage("Image URL must be a valid URL"),
  body("ingredients").isArray({ min: 1 }).withMessage("At least one ingredient is required"),
  body("ingredients.*").isString().notEmpty(),
  body("steps").isArray({ min: 1 }).withMessage("At least one step is required"),
  body("steps.*").isString().notEmpty(),
  handleValidation,
];

export const validateUpdateRecipe = [
  body("title").optional().isString().notEmpty(),
  body("slug").optional().isString(),
  body("description").optional().isString(),
  body("imageUrl").optional({ nullable: true }).isURL(),
  body("ingredients").optional().isArray({ min: 1 }),
  body("ingredients.*").optional().isString().notEmpty(),
  body("steps").optional().isArray({ min: 1 }),
  body("steps.*").optional().isString().notEmpty(),
  handleValidation,
];

export const validateSetPublished = [
  body("isPublished").isBoolean().withMessage("isPublished must be true or false"),
  handleValidation,
];