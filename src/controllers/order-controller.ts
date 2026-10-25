import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import { CartRequest } from "../middlewares/cart-identity-middleware.ts";
import * as orderHandler from "../handlers/order-handler.ts";
import {
  CheckoutInput,
  OrderFilters,
  UpdateOrderStatusInput,
  TrackOrderInput,
} from "../types/order.ts";

export const checkout = async (req: CartRequest, res: Response, next: NextFunction) => {
  try {
    const order = await orderHandler.checkout(req.cartIdentity!, req.body as CheckoutInput);
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const track = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await orderHandler.trackOrder(req.body as TrackOrderInput);
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const listMine = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const result = await orderHandler.listMyOrders(req.customer!.id, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getMine = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid order identifier");
    }
    const order = await orderHandler.getMyOrderById(req.customer!.id, id);
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const listAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
        const filters: OrderFilters = {
      status: req.query.status as OrderFilters["status"],
      customerId: req.query.customerId as string | undefined,
      search:
        typeof req.query.search === "string" ? req.query.search.slice(0, 100) : undefined,
    };
    const result = await orderHandler.listOrdersAdmin(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const countsAdmin = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const counts = await orderHandler.getOrderCountsAdmin();
    res.status(200).json({ success: true, data: counts });
  } catch (err) {
    next(err);
  }
};

export const getAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid order identifier");
    }
    const order = await orderHandler.getOrderAdmin(id);
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const updateStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid order identifier");
    }
        const order = await orderHandler.updateOrderStatus(
      id,
      req.body as UpdateOrderStatusInput,
      req.admin!.id,
    );
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};