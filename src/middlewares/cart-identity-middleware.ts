import { Request, Response, NextFunction } from "express";
import { randomBytes } from "crypto";
import { AuthRequest } from "./auth-middleware.ts";
import { CartIdentity } from "../types/cart.ts";

export interface CartRequest extends AuthRequest {
  cartIdentity?: CartIdentity;
}

// Runs AFTER authenticate — authenticate is optional-on-failure here, not
// required, since a guest legitimately has no token at all.

export const resolveCartIdentity = (req: CartRequest, res: Response, next: NextFunction) => {
  // A logged-in customer's identity always wins if present.
  if (req.customer) {
    req.cartIdentity = { customerId: req.customer.id };
    return next();
  }

  // Otherwise, look for a guest token the client already has.
  const existingToken = req.header("X-Guest-Token");
  if (existingToken) {
    req.cartIdentity = { sessionToken: existingToken };
    return next();
  }

  // First-ever visit — mint a new guest token and hand it back via a
  // response header so the frontend can store it for next time.
  const newToken = randomBytes(24).toString("hex");
  res.setHeader("X-Guest-Token", newToken);
  req.cartIdentity = { sessionToken: newToken };
  next();
};