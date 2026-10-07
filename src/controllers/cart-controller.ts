import { Response, NextFunction } from "express";
import { CartRequest } from "../middlewares/cart-identity-middleware.ts";
import * as cartHandler from "../handlers/cart-handler.ts";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import { AddCartItemInput, UpdateCartItemInput } from "../types/cart.ts";

export const getCart = async (req: CartRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await cartHandler.getCart(req.cartIdentity!);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

export const addItem = async (req: CartRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await cartHandler.addItem(req.cartIdentity!, req.body as AddCartItemInput);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

export const updateItemQuantity = async (req: CartRequest, res: Response, next: NextFunction) => {
  try {
    const {itemId} = req.params;
    if (typeof itemId !== "string") {
      throw new Error("Invalid item identifier");
    }
    const cart = await cartHandler.updateItemQuantity(
      req.cartIdentity!,
      itemId,
      req.body as UpdateCartItemInput,
    );
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

export const mergeCart = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { guestToken } = req.body as { guestToken: string };
    await cartHandler.mergeGuestCartIntoCustomer(req.customer!.id, guestToken);
    res.status(200).json({ success: true, data: { message: "Cart merged" } });
  } catch (err) {
    next(err);
  }
};

export const removeItem = async (req: CartRequest, res: Response, next: NextFunction) => {
  try {
     const {itemId} = req.params;
    if (typeof itemId !== "string") {
      throw new Error("Invalid item identifier");
    }
    const cart = await cartHandler.removeItem(req.cartIdentity!, itemId);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

export const clearCart = async (req: CartRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await cartHandler.clearCart(req.cartIdentity!);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};