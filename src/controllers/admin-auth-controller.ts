import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as adminAuthHandler from "../handlers/admin-auth-handler.ts";
import {
  AdminLoginInput,
  UpdateAdminProfileInput,
  ChangeAdminPasswordInput,
  ResetAdminPasswordInput,
} from "../types/admin.ts";

export const login = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await adminAuthHandler.loginAdmin(req.body as AdminLoginInput);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const admin = await adminAuthHandler.getAdminProfile(req.admin!.id);
    res.status(200).json({ success: true, data: admin });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const admin = await adminAuthHandler.updateAdminProfile(
      req.admin!.id,
      req.body as UpdateAdminProfileInput,
    );
    res.status(200).json({ success: true, data: admin });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await adminAuthHandler.changeAdminPassword(
      req.admin!.id,
      req.body as ChangeAdminPasswordInput,
    );
    res.status(200).json({ success: true, data: { message: "Password updated" } });
  } catch (err) {
    next(err);
  }
};

export const requestPasswordReset = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await adminAuthHandler.requestAdminPasswordReset(req.body.email);
    // Same generic response whether or not the email matched an OWNER —
    // this is enforced in the handler; the controller just doesn't
    // second-guess it.
    res.status(200).json({
      success: true,
      data: { message: `A reset link has been sent to ${req.body.email}` },
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await adminAuthHandler.resetAdminPassword(req.body as ResetAdminPasswordInput);
    res.status(200).json({ success: true, data: { message: "Password reset successful" } });
  } catch (err) {
    next(err);
  }
};