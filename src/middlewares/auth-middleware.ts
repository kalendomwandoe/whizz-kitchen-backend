import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../constants/index.ts";
import { AdminRole, AdminJwtPayload } from "../types/admin.ts";
import { CustomerJwtPayload } from "../types/customer.ts";
import { AppError } from "../utils/error-handler.ts";
import { verifyCustomerToken } from "../utils/customer-token.ts";

if (!process.env.ADMIN_JWT_SECRET) {
  throw new Error("Missing required env var: ADMIN_JWT_SECRET");
}
if (!process.env.CUSTOMER_JWT_SECRET) {
  throw new Error("Missing required env var: CUSTOMER_JWT_SECRET");
}
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET;
const CUSTOMER_JWT_SECRET = process.env.CUSTOMER_JWT_SECRET;

export interface AuthRequest extends Request {
  admin?: AdminJwtPayload;
  customer?: CustomerJwtPayload;
}

// ─── Verify JWT (admin or customer) ────────────────────────────────────────

export const authenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer "))
    return next(new AppError("No token provided", 401));

  const token = authHeader.split(" ")[1];
  if (!token) return next(new AppError("No token provided", 401));

  // Try the admin secret first, then the customer secret.
  // Only one will ever validate a given token's signature —
  // the wrong secret produces a cryptographic failure, not a
  // guess. Neither payload is trusted until its matching
  // secret confirms it.
  let adminPayload: AdminJwtPayload | null = null;
  try {
    const decoded = jwt.verify(token, ADMIN_JWT_SECRET) as AdminJwtPayload;
    if (decoded.type !== "admin") {
      return next(new AppError("Invalid token payload", 401));
    }
    adminPayload = decoded;
  } catch {
    // Not a valid admin token — fall through and try customer.
  }

  if (adminPayload) {
    try {
      // A valid signature only proves this token was issued at some point.
      // The database says whether this person is STILL an active admin, and
      // what their role is NOW (the role inside the token may be out of date).
      const admin = await prisma.admin.findUnique({
        where: { id: adminPayload.id },
        select: { id: true, email: true, role: true, isActive: true },
      });
      if (!admin || !admin.isActive) {
        return next(
          new AppError("This account has been deactivated. Contact the owner for help.", 401),
        );
      }

      req.admin = { type: "admin", id: admin.id, email: admin.email, role: admin.role };
      return next();
    } catch (err) {
      return next(err);
    }
  }

  try {
    const decoded = jwt.verify(token, CUSTOMER_JWT_SECRET) as CustomerJwtPayload;
    if (decoded.type !== "customer") {
      return next(new AppError("Invalid token payload", 401));
    }
    req.customer = decoded;
    return next();
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }
};

//cart identity middleware should run after authenticate, so that if a customer is logged in, their identity is used for the cart instead of a guest token. This is handled in the cart-identity-middleware.ts file.

export const authenticateOptional = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return next(); // no token — proceed as guest

  const token = authHeader.split(" ")[1];
  if (!token) return next();

  try {
    req.customer = verifyCustomerToken(token);
  } catch {
    // Invalid/expired token on a route that allows guests — proceed as
    // guest rather than blocking the request entirely.
  }
  next();
};

// ─── Admin guard — optionally restrict to specific roles ───────────────────

export const requireAdmin =
  (...roles: AdminRole[]) =>
  (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.admin) return next(new AppError("Admin access required", 403));
    if (roles.length > 0 && !roles.includes(req.admin.role)) {
      return next(new AppError("Forbidden: insufficient permissions", 403));
    }
    next();
  };

// ─── Customer guard ─────────────────────────────────────────────────────────

export const requireCustomer = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  if (!req.customer) return next(new AppError("Customer access required", 403));
  next();
};