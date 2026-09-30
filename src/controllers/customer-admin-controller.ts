import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as customerAdminHandler from "../handlers/customer-admin-handler.ts";
import {
  CustomerFilters,
  AdminCreateCustomerInput,
  AdminUpdateCustomerInput,
} from "../types/admin-customer.ts";
import { AppError } from "../utils/error-handler.ts";


//BASICALLY CUSTOMER CRUD

export const listCustomers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const filters: CustomerFilters = { search: req.query.search as string | undefined };
    const result = await customerAdminHandler.listCustomers(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getCustomerById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
     const { id } = req.params;
    if (typeof id !== "string") {
      throw new AppError("Invalid route parameter", 400);
    }
    const customer = await customerAdminHandler.getCustomerById(id);
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

export const createCustomer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await customerAdminHandler.createCustomerByAdmin(
      req.body as AdminCreateCustomerInput,
    );
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new AppError("Invalid route parameter", 400);
    }
    const customer = await customerAdminHandler.updateCustomerByAdmin(
      id,
      req.body as AdminUpdateCustomerInput,
    );
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

export const triggerCustomerPasswordReset = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new AppError("Invalid route parameter", 400);
    }
    await customerAdminHandler.triggerPasswordReset(id);
    res.status(200).json({ success: true, data: { message: "Reset email triggered" } });
  } catch (err) {
    next(err);
  }
};

export const triggerCustomerVerificationEmail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new AppError("Invalid route parameter", 400);
    }
    await customerAdminHandler.triggerVerificationEmail(id);
    res.status(200).json({ success: true, data: { message: "Verification email triggered" } });
  } catch (err) {
    next(err);
  }
};

export const markCustomerEmailVerified = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new AppError("Invalid route parameter", 400);
    }
    const customer = await customerAdminHandler.markEmailVerified(id);
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};