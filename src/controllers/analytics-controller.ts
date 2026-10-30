import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as analyticsHandler from "../handlers/analytics-handler.ts";
import { addDays, todayInNairobi } from "../utils/nairobi-dates.ts";

export const overview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // No dates given: the last 30 days, ending today (Nairobi time).
    const to = typeof req.query.to === "string" ? req.query.to : todayInNairobi();
    const from = typeof req.query.from === "string" ? req.query.from : addDays(to, -29);

    const data = await analyticsHandler.getOverview(from, to);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};