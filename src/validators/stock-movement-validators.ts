import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateStockMovement = [
  body("variantId").isString().notEmpty().withMessage("variantId is required"),
  body("quantity")
    .isInt({ allow_leading_zeroes: false })
    .custom((value) => value !== 0)
    .withMessage("Quantity must be a non-zero integer"),
  body("reason")
    .isIn(["RESTOCK", "CORRECTION", "SPOILAGE"])
    .withMessage("Reason must be RESTOCK, CORRECTION, or SPOILAGE"),
  body("note").optional().isString(),
  handleValidation,
];