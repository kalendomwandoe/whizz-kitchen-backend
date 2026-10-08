import bcrypt from "bcrypt";
import { prisma } from "../constants/index.ts";
import { signCustomerToken } from "../utils/customer-token.ts";
import {
  issueVerificationToken,
  consumeVerificationToken,
} from "./verification-token-handler.ts";

import { VerificationTokenType } from "../generated/prisma/enums.ts";
import {
  RegisterCustomerInput,
  LoginCustomerInput,
  UpdateCustomerProfileInput,
  ChangePasswordInput,
  CustomerAuthResult,
} from "../types/customer.ts";
import { AppError } from "../utils/error-handler.ts";
import { sendVerificationMessage, sendPasswordResetMessage } from "../emails/auth-emails.ts";

const SALT_ROUNDS = 12;
const EMAIL_VERIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24h
const PASSWORD_RESET_EXPIRY_MS = 30 * 60 * 1000; // 30min — security-sensitive, kept tight

// Never return passwordHash to the client — this shape is reused everywhere
// a customer record leaves the handler.
const publicCustomer = (customer: {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  createdAt: Date;
}) => ({
  id: customer.id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  emailVerified: customer.emailVerified,
  createdAt: customer.createdAt,
});
// Register

export const registerCustomer = async (
  data: RegisterCustomerInput,
): Promise<CustomerAuthResult> => {
  const existing = await prisma.customer.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  if (data.password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const customer = await prisma.customer.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
    },
  });

  // Send verification email (best-effort)
  try {
    await sendVerificationEmail(customer.id);
  } catch {
    // swallow
  }

  return {
    customer: publicCustomer(customer),
    token: signCustomerToken({ id: customer.id, email: customer.email }),
  };
};

// Login

export const loginCustomer = async (
  data: LoginCustomerInput,
): Promise<CustomerAuthResult> => {
  const customer = await prisma.customer.findUnique({
    where: { email: data.email },
  });

  // Same error whether the email doesn't exist or the password is wrong —
  // distinguishing the two lets an attacker enumerate registered emails.
  const invalid = () => new AppError("Invalid email or password", 401);

  if (!customer) throw invalid();

  const passwordMatches = await bcrypt.compare(
    data.password,
    customer.passwordHash,
  );
  if (!passwordMatches) throw invalid();

  return {
    customer: publicCustomer(customer),
    token: signCustomerToken({ id: customer.id, email: customer.email }),
  };
};

// Profile

export const getProfile = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) throw new AppError("Customer not found", 404);

  const { passwordHash: _passwordHash, ...rest } = customer;
  return rest;
};

export const updateProfile = async (
  customerId: string,
  data: UpdateCustomerProfileInput,
) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw new AppError("Customer not found", 404);

  const newEmail = data.email;
  const emailChanged = newEmail !== undefined && newEmail !== customer.email;

  if (emailChanged) {
    const dup = await prisma.customer.findUnique({ where: { email: newEmail } });
    if (dup) throw new AppError("An account with this email already exists", 409);
  }

  const updated = await prisma.customer.update({
    where: { id: customerId },
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      // A new address hasn't been proven to belong to this person yet.
      ...(emailChanged && { emailVerified: false }),
    },
  });

  if (emailChanged) {
    try {
      await sendVerificationEmail(customerId);
    } catch {
      // Best-effort: they can request another from their account details page.
    }
  }

  return publicCustomer(updated);
};
// Change Password

export const changePassword = async (
  customerId: string,
  data: ChangePasswordInput,
) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) throw new AppError("Customer not found", 404);

  const matches = await bcrypt.compare(
    data.currentPassword,
    customer.passwordHash,
  );
  if (!matches) throw new AppError("Current password is incorrect", 401);

  if (data.newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(data.newPassword, SALT_ROUNDS);

  await prisma.customer.update({
    where: { id: customerId },
    data: { passwordHash },
  });
};

// Token helpers (shared by both flows)



// Email Verification

export const sendVerificationEmail = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) throw new AppError("Customer not found", 404);
  if (customer.emailVerified)
    throw new AppError("Email is already verified", 400);

const rawToken = await issueVerificationToken(
    { customerId },
    VerificationTokenType.EMAIL_VERIFICATION,
    EMAIL_VERIFICATION_EXPIRY_MS,
  );

  await sendVerificationMessage(customer.email, customer.name, rawToken);
};

export const verifyEmail = async (rawToken: string) => {
  const record = await consumeVerificationToken(
    rawToken,
    VerificationTokenType.EMAIL_VERIFICATION,
  );
  if (!record.customerId) {
    // This token belongs to an admin, not a customer.
    throw new AppError("Invalid or expired token", 400);
  }
  await prisma.customer.update({
    where: { id: record.customerId },
    data: { emailVerified: true },
  });
};

// Password Reset

export const requestPasswordReset = async (email: string) => {
  const customer = await prisma.customer.findUnique({ where: { email } });
  // Silent no-op if the email isn't registered — the controller always
  // returns the same generic response either way, so this never leaks
  // which emails have accounts.
  if (!customer) return;

 const rawToken = await issueVerificationToken(
    { customerId: customer.id },
    VerificationTokenType.PASSWORD_RESET,
    PASSWORD_RESET_EXPIRY_MS,
  );

  await sendPasswordResetMessage(customer.email, customer.name, rawToken);
};

export const resetPassword = async (rawToken: string, newPassword: string) => {
  const record = await consumeVerificationToken(
    rawToken,
    VerificationTokenType.PASSWORD_RESET,
  );
 if (!record.customerId) {
    // This token belongs to an admin, not a customer.
    throw new AppError("Invalid or expired token", 400);
  }
  if (newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.customer.update({
    where: { id: record.customerId },
    data: { passwordHash },
  });
};