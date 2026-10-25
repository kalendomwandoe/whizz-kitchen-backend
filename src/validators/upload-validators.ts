import { param } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateUploadKind = [
  param("kind")
    .isIn(["products", "recipes", "categories"])
    .withMessage("kind must be products, recipes or categories"),
  handleValidation,
];