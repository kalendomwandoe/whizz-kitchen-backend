import jwt from "jsonwebtoken";
import { AdminJwtPayload} from "../types/admin.ts";
import {AdminRole} from "../types/admin.ts";

const SECRET = process.env.ADMIN_JWT_SECRET;

if (!SECRET) {
  // Fail loudly at boot rather than silently signing with `undefined`.
  throw new Error("ADMIN_JWT_SECRET is not set");
}



export const signAdminToken = (admin: {
  id: string;
  email: string;
  role: AdminRole;
}): string => {
  const payload: AdminJwtPayload = {
    type: "admin",
    id: admin.id,
    email: admin.email,
    role: admin.role,
  };
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
};

export const verifyAdminToken = (token: string): AdminJwtPayload => {
  const decoded = jwt.verify(token, SECRET) as AdminJwtPayload;
  if (decoded.type !== "admin") {
    // A validly-signed staff token (or anything else) reaching here means
    // someone is trying to replay a token across the trust boundary.
    throw new Error("Token is not an admin token");
  }
  return decoded;
};
