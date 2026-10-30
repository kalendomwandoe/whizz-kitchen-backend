import bcrypt from "bcrypt";
import { prisma } from "../constants/index.ts";
import { signAdminToken } from "../utils/admin-token.ts";
import {
  issueVerificationToken,
  consumeVerificationToken,
} from "./verification-token-handler.ts";
import { VerificationTokenType } from "../generated/prisma/enums.ts";
import {
  AdminLoginInput,
  AdminAuthResult,
  UpdateAdminProfileInput,
  ChangeAdminPasswordInput,
  ResetAdminPasswordInput,
} from "../types/admin.ts";
import { AppError } from "../utils/error-handler.ts";

const SALT_ROUNDS = 12;
const ADMIN_PASSWORD_RESET_EXPIRY_MS = 30 * 60 * 1000; // 30min

// Admin's mirrored type already excludes passwordHash — nothing to strip.
const publicAdmin = <T extends { passwordHash: string }>(
  admin: T,
): Omit<T, "passwordHash"> => {
  const { passwordHash: _passwordHash, ...rest } = admin;
  return rest;
};

// ─────────────────────────────────────────────────────────
// NOTE ON HOW THE VERY FIRST ADMIN GETS CREATED:
// There is deliberately no public "register" function in this file.
// If there were, anyone could create themselves an OWNER account.
// The first OWNER is created by prisma/seed.ts, run once by hand,
// bypassing the API entirely. Every admin after that is created via
// createStaff in staff-admin-handler.ts, which requires an existing
// OWNER to already be logged in.
// ─────────────────────────────────────────────────────────

// Login

export const loginAdmin = async (
  data: AdminLoginInput,
): Promise<AdminAuthResult> => {
  const admin = await prisma.admin.findUnique({ where: { email: data.email } });

  const invalid = () => new AppError("Invalid email or password", 401);
  if (!admin) throw invalid();

  const passwordMatches = await bcrypt.compare(data.password, admin.passwordHash);
  if (!passwordMatches) throw invalid();

  // Checked after the password — a deactivated account rejects a wrong
  // password with the same generic error, not a different one that
  // would confirm the account exists.
  if (!admin.isActive) {
    throw new AppError(
      "This account has been deactivated. Contact the owner for help.",
      403,
    );
  }

  return {
    admin: publicAdmin(admin),
    token: signAdminToken(admin),
  };
};

// Profile

export const getAdminProfile = async (adminId: string) => {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) throw new AppError("Admin not found", 404);
  return publicAdmin(admin);
};

export const updateAdminProfile = async (
  adminId: string,
  data: UpdateAdminProfileInput,
) => {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) throw new AppError("Admin not found", 404);

  if (data.email && data.email !== admin.email) {
    const dup = await prisma.admin.findUnique({ where: { email: data.email } });
    if (dup) throw new AppError("An account with this email already exists", 409);
  }

    // Only these two fields may be changed here. Without this, a request containing
  // "role" or "isActive" would be written straight to the database.
  const updated = await prisma.admin.update({
    where: { id: adminId },
    data: { name: data.name, email: data.email },
  });
};

// Change Password (self-service — requires knowing the current password)

export const changeAdminPassword = async (
  adminId: string,
  data: ChangeAdminPasswordInput,
) => {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) throw new AppError("Admin not found", 404);

  const matches = await bcrypt.compare(data.currentPassword, admin.passwordHash);
    // 400, not 401: a 401 would make the dashboard think the session expired and sign the person out.
  if (!matches) throw new AppError("Current password is incorrect", 400);

  if (data.newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(data.newPassword, SALT_ROUNDS);
  await prisma.admin.update({ where: { id: adminId }, data: { passwordHash } });
};

// ─────────────────────────────────────────────────────────
// Password Reset — OWNER ONLY.
// Staff who forget their password get reset directly by the Owner
// (see resetStaffPassword in staff-admin-handler.ts) — no email link,
// since the Owner is right there to do it. This email flow exists
// specifically because the Owner has nobody above them to ask.
// ─────────────────────────────────────────────────────────

export const requestAdminPasswordReset = async (email: string) => {
  const admin = await prisma.admin.findUnique({ where: { email } });

  // Silent no-op if not found, or not an OWNER — same enumeration-safety
  // reasoning as the customer flow, plus: staff never get this path.
  if (!admin || admin.role !== "OWNER") return;

  const rawToken = await issueVerificationToken(
    { adminId: admin.id },
    VerificationTokenType.PASSWORD_RESET,
    ADMIN_PASSWORD_RESET_EXPIRY_MS,
  );

  // TODO: wire up an admin-facing email once needed — deliberately
  // deferred, same as the customer flow was before Resend was added.
  console.log(`[admin password reset] token for ${admin.email}: ${rawToken}`);
};

export const resetAdminPassword = async (data: ResetAdminPasswordInput) => {
  const record = await consumeVerificationToken(
    data.token,
    VerificationTokenType.PASSWORD_RESET,
  );

  if (!record.adminId) {
    // This token belongs to a customer, not an admin.
    throw new AppError("Invalid or expired token", 400);
  }

  if (data.newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(data.newPassword, SALT_ROUNDS);
  await prisma.admin.update({
    where: { id: record.adminId },
    data: { passwordHash },
  });
};