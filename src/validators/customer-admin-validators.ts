import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCreateCustomer = [
  body("name").isString().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("phone").optional().isString(),
  handleValidation,
];

export const validateUpdateCustomer = [
  body("name").optional().isString().notEmpty(),
  body("email").optional().isEmail().withMessage("A valid email is required"),
  body("phone").optional().isString(),
  handleValidation,
];