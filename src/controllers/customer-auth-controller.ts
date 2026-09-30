import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as customerAuthHandler from "../handlers/customer-auth-handler.ts";
import {
  RegisterCustomerInput,
  LoginCustomerInput,
  UpdateCustomerProfileInput,
  ChangePasswordInput,
} from "../types/customer.ts";

export const register = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await customerAuthHandler.registerCustomer(
      req.body as RegisterCustomerInput,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await customerAuthHandler.loginCustomer(req.body as LoginCustomerInput);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await customerAuthHandler.getProfile(req.customer!.id);
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await customerAuthHandler.updateProfile(
      req.customer!.id,
      req.body as UpdateCustomerProfileInput,
    );
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await customerAuthHandler.changePassword(
      req.customer!.id,
      req.body as ChangePasswordInput,
    );
    res.status(200).json({ success: true, data: { message: "Password updated" } });
  } catch (err) {
    next(err);
  }
};

export const resendVerificationEmail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await customerAuthHandler.sendVerificationEmail(req.customer!.id);
    res.status(200).json({ success: true, data: { message: "Verification email sent" } });
  } catch (err) {
    next(err);
  }
};

export const verifyEmail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await customerAuthHandler.verifyEmail(req.body.token);
    res.status(200).json({ success: true, data: { message: "Email verified" } });
  } catch (err) {
    next(err);
  }
};

export const requestPasswordReset = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await customerAuthHandler.requestPasswordReset(req.body.email);
    res.status(200).json({
      success: true,
      data: { message: "If that email is registered, a reset link has been sent" },
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await customerAuthHandler.resetPassword(req.body.token, req.body.newPassword);
    res.status(200).json({ success: true, data: { message: "Password reset successful" } });
  } catch (err) {
    next(err);
  }
};