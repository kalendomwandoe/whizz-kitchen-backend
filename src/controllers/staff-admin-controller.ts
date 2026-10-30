import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as staffAdminHandler from "../handlers/staff-admin-handler.ts";
import { CreateStaffInput, UpdateStaffInput, StaffFilters } from "../types/admin.ts";

//BASICALLY CRUD FOR THE STAFF ACCOUNTS, ONLY ACCESSIBLE BY "OWNER" ADMINS

export const listStaff = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filters: StaffFilters = { search: req.query.search as string | undefined };
    const staff = await staffAdminHandler.listStaff(filters);
    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

export const getStaffById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {id}=req.params;
    if(typeof id !== "string"){
      throw new Error("Invalid route parameter");
    }
    const staff = await staffAdminHandler.getStaffById(id);
    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

export const createStaff = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // req.admin!.id — the currently logged-in Owner becomes createdById,
    // never something the client supplies in the body.
    const staff = await staffAdminHandler.createStaff(
      req.body as CreateStaffInput,
      req.admin!.id,
    );
    res.status(201).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

export const updateStaff = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {id}=req.params;
    if(typeof id !== "string"){
      throw new Error("Invalid route parameter");
    }
       const staff = await staffAdminHandler.updateStaff(
      id,
      req.body as UpdateStaffInput,
      req.admin!.id,
    );
    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

export const setStaffActive = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {id}=req.params;
    if(typeof id !== "string"){
      throw new Error("Invalid route parameter");
    }
      const staff = await staffAdminHandler.setStaffActive(
      id,
      req.body.isActive as boolean,
      req.admin!.id,
    );
    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

export const resetStaffPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
      const {id}=req.params;
    if(typeof id !== "string"){
      throw new Error("Invalid route parameter");
    }
    await staffAdminHandler.resetStaffPassword(id, req.body.newPassword);
    res.status(200).json({ success: true, data: { message: "Staff password reset" } });
  } catch (err) {
    next(err);
  }
};