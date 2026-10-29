import { body, query } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateReview = [
  body("productId").isString().notEmpty().withMessage("productId is required"),
  body("authorName")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage("Name must be 1 to 60 characters"),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
  body("comment")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment must be 1000 characters or fewer"),
  handleValidation,
];

export const validateSetApproval = [
  body("isApproved").isBoolean().withMessage("isApproved must be true or false"),
  handleValidation,
];


export const validateEligibility = [
  query("productId").isString().notEmpty().withMessage("productId is required"),
  handleValidation,
];