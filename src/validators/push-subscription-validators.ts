import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateSubscribe = [
  body("endpoint").isURL().withMessage("A valid endpoint URL is required"),
  body("keys.p256dh").isString().notEmpty().withMessage("keys.p256dh is required"),
  body("keys.auth").isString().notEmpty().withMessage("keys.auth is required"),
  handleValidation,
];

export const validateUnsubscribe = [
  body("endpoint").isURL().withMessage("A valid endpoint URL is required"),
  handleValidation,
];