import { query } from "express-validator";
import { handleValidation } from "../middlewares/validate.ts";

// "2026-10-30": the right shape AND a date that really exists (not 2026-02-31).
const dateParam = (name: string) =>
  query(name)
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage(`${name} must look like 2026-10-30`)
    .bail()
    .custom((value: string) => new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value)
    .withMessage(`${name} is not a real date`);

export const validateAnalyticsQuery = [dateParam("from"), dateParam("to"), handleValidation];