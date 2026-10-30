import { randomBytes } from "crypto";
import bcrypt from "bcrypt";
import { prisma } from "../constants/index.ts";
import {
  requestPasswordReset,
  sendVerificationEmail,
} from "./customer-auth-handler.ts";
import {
  CustomerFilters,
  AdminCreateCustomerInput,
  AdminUpdateCustomerInput,
} from "../types/admin-customer.ts";
import { AppError } from "../utils/error-handler.ts";

const SALT_ROUNDS = 12;

// Every query here selects explicit fields rather than using `include` on
// a full model fetch — passwordHash must never leave this file, and an
// explicit select makes that a compile-time guarantee rather than
// something to remember to strip out afterward
const customerListSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  emailVerified: true,
  createdAt: true,
  _count: { select: { orders: true } },
} as const;

// List

export const listCustomers = async (
  filters: CustomerFilters,
  page = 1,
  limit = 20,
) => {
  const where: Record<string, unknown> = {
    ...(filters.search && {
      OR: [
        { name: { contains: filters.search, mode: "insensitive" } },
        { email: { contains: filters.search, mode: "insensitive" } },
        { phone: { contains: filters.search, mode: "insensitive" } },
      ],
    }),
  };

  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      select: customerListSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    customers,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

// Get Single

export const getCustomerById = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      ...customerListSelect,
      orders: {
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
  if (!customer) throw new AppError("Customer not found", 404);
  return customer;
};

// ─── Create (staff-registered, e.g. phone/in-person orders) ──────────────────
// Staff never set or see the password — a random one is generated
// internally and immediately discarded; the customer sets their own via
// the same "reset your password" email flow self-service resets use.

export const createCustomerByAdmin = async (data: AdminCreateCustomerInput) => {
  const existing = await prisma.customer.findUnique({
    where: { email: data.email },
  });
  if (existing)
    throw new AppError("An account with this email already exists", 409);

  const randomPassword = randomBytes(24).toString("hex");
  const passwordHash = await bcrypt.hash(randomPassword, SALT_ROUNDS);

  const customer = await prisma.customer.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
    },
    select: customerListSelect,
  });

  // Best-effort — the account still exists even if the email fails to
  // send; staff can retry via triggerPasswordReset below.
  try {
    await requestPasswordReset(data.email);
  } catch {
    // swallow — not the caller's problem
  }

  return customer;
};

// Update

export const updateCustomerByAdmin = async (
  customerId: string,
  data: AdminUpdateCustomerInput,
) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) throw new AppError("Customer not found", 404);

  if (data.email && data.email !== customer.email) {
    const dup = await prisma.customer.findUnique({
      where: { email: data.email },
    });
    if (dup)
      throw new AppError("An account with this email already exists", 409);
  }

  return prisma.customer.update({
    where: { id: customerId },
       // Only these three fields can be edited here. Anything else in the request
    // (a password hash, the verified flag, and so on) is ignored.
    data: { name: data.name, email: data.email, phone: data.phone },
    select: customerListSelect,
  });
};

// Trigger Password Reset (staff-initiated)
// For a customer who calls in locked out — same email/token flow as the
// self-service "forgot password" request, just triggered by staff instead
// of the customer typing their own email in.

export const triggerPasswordReset = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) throw new AppError("Customer not found", 404);

  await requestPasswordReset(customer.email);
};

// Email Verification (staff-initiated)
// Same token-issuing flow as the customer's own "resend verification"
// button — sendVerificationEmail already checks existence and
// already-verified status, so this is a thin staff-facing entry point
// into it.

export const triggerVerificationEmail = async (customerId: string) => {
  await sendVerificationEmail(customerId);
};

// For when the email genuinely never arrives (spam filter, typo'd
// address the customer has since corrected by phone, etc.) — staff mark
// it verified directly after confirming identity some other way. This
// bypasses the token flow entirely, so it's a deliberate manual override,
// not something exposed to customers themselves.

export const markEmailVerified = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) throw new AppError("Customer not found", 404);
  if (customer.emailVerified) {
    throw new AppError("Email is already verified", 400);
  }

  return prisma.customer.update({
    where: { id: customerId },
    data: { emailVerified: true },
    select: customerListSelect,
  });
};