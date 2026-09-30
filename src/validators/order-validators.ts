import { body } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

export const validateCheckout = [
  body("customerName").isString().notEmpty().withMessage("Name is required"),
  body("customerPhone").isString().notEmpty().withMessage("Phone is required"),
  body("deliveryAddress").isString().notEmpty().withMessage("Delivery address is required"),
  handleValidation,
];

export const validateTrackOrder = [
  body("orderNumber").isInt({ min: 1 }).withMessage("A valid order number is required"),
  body("customerPhone").isString().notEmpty().withMessage("Phone is required"),
  handleValidation,
];

export const validateUpdateStatus = [
  body("status")
    .isIn(["PENDING", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"])
    .withMessage("Invalid status value"),
  handleValidation,
];