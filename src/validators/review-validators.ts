import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateReview = [
  body("productId").isString().notEmpty().withMessage("productId is required"),
  body("authorName").isString().notEmpty().withMessage("Name is required"),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
  body("comment").optional().isString(),
  handleValidation,
];