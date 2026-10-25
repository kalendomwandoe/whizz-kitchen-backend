import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as pushHandler from "../handlers/push-subscription-handler.ts";
import { SubscribeInput, UnsubscribeInput } from "../types/push-subscription.ts";

export const subscribe = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const subscription = await pushHandler.subscribe(
      req.admin!.id,
      req.body as SubscribeInput,
    );
    res.status(201).json({ success: true, data: subscription });
  } catch (err) {
    next(err);
  }
};

export const listMine = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const subscriptions = await pushHandler.listMySubscriptions(req.admin!.id);
    res.status(200).json({ success: true, data: subscriptions });
  } catch (err) {
    next(err);
  }
};

export const unsubscribe = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { endpoint } = req.body as UnsubscribeInput;
    await pushHandler.unsubscribe(req.admin!.id, endpoint);
    res.status(200).json({ success: true, data: { message: "Unsubscribed" } });
  } catch (err) {
    next(err);
  }
};


export const sendTest = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pushHandler.sendTestPush(req.admin!.id);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const publicKey = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    res.status(200).json({ success: true, data: { publicKey: pushHandler.getPublicKey() } });
  } catch (err) {
    next(err);
  }
};