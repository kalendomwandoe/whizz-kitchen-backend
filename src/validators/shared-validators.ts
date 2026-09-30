import { param } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateIdParam = [
  param("id").isString().notEmpty().withMessage("A valid id is required"),
  handleValidation,
];