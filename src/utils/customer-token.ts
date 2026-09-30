import jwt from "jsonwebtoken";
import { CustomerJwtPayload} from "../types/customer.ts";

const SECRET = process.env.CUSTOMER_JWT_SECRET;

if (!SECRET) {
  // Fail loudly at boot rather than silently signing with `undefined`.
  throw new Error("CUSTOMER_JWT_SECRET is not set");
}



export const signCustomerToken = (customer: {
  id: string;
  email: string;
}): string => {
  const payload: CustomerJwtPayload = {
    type: "customer",
    id: customer.id,
    email: customer.email,
  };
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
};

export const verifyCustomerToken = (token: string): CustomerJwtPayload => {
  const decoded = jwt.verify(token, SECRET) as CustomerJwtPayload;
  if (decoded.type !== "customer") {
    // A validly-signed staff token (or anything else) reaching here means
    // someone is trying to replay a token across the trust boundary.
    throw new Error("Token is not a customer token");
  }
  return decoded;
};
