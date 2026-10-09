import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateReview = [
  body("productId").isString().notEmpty().withMessage("productId is required"),
  body("authorName")
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage("Name is required (60 characters max)"),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
  body("comment")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment must be 1000 characters or fewer"),
  handleValidation,
];