import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as stockMovementHandler from "../handlers/stock-movement-handler.ts";
import { StockMovementFilters, CreateStockMovementInput } from "../types/stock-movement.ts";

export const list = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const filters: StockMovementFilters = {
      variantId: req.query.variantId as string | undefined,
      reason: req.query.reason as StockMovementFilters["reason"],
    };
    const result = await stockMovementHandler.listStockMovements(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const movement = await stockMovementHandler.createStockMovement(
      req.body as CreateStockMovementInput,
      req.admin!.id,
    );
    res.status(201).json({ success: true, data: movement });
  } catch (err) {
    next(err);
  }
};