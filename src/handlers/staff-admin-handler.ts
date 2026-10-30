import bcrypt from "bcrypt";
import { prisma } from "../constants/index.ts";
import { CreateStaffInput, UpdateStaffInput, StaffFilters } from "../types/admin.ts";
import { AppError } from "../utils/error-handler.ts";

const SALT_ROUNDS = 12;

const staffSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
} as const;

// List

export const listStaff = async (filters: StaffFilters) => {
  const where: Record<string, unknown> = {
    ...(filters.search && {
      OR: [
        { name: { contains: filters.search, mode: "insensitive" } },
        { email: { contains: filters.search, mode: "insensitive" } },
      ],
    }),
  };

  return prisma.admin.findMany({
    where,
    select: staffSelect,
    orderBy: { createdAt: "desc" },
  });
};

// Get Single

export const getStaffById = async (staffId: string) => {
  const staff = await prisma.admin.findUnique({
    where: { id: staffId },
    select: staffSelect,
  });
  if (!staff) throw new AppError("Staff account not found", 404);
  return staff;
};

// Create — the Owner types a real password directly for a new hire;
// this is the internal-team equivalent of createCustomerByAdmin, just
// without the random-password/email-link pattern, since staff are
// trusted and present when their account is created.

export const createStaff = async (
  data: CreateStaffInput,
  createdById: string,
) => {
  const existing = await prisma.admin.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError("An account with this email already exists", 409);

  if (data.password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  return prisma.admin.create({
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
      passwordHash,
      createdById,
    },
    select: staffSelect,
  });
};

// Update — only the fields an Owner may edit are copied across, so a request
// can never sneak other fields (like a password hash) into the update.

export const updateStaff = async (
  staffId: string,
  data: UpdateStaffInput,
  actingAdminId: string,
) => {
  const staff = await prisma.admin.findUnique({ where: { id: staffId } });
  if (!staff) throw new AppError("Staff account not found", 404);

  // Stops the last owner from demoting themselves and leaving nobody in charge.
  if (staffId === actingAdminId && data.role && data.role !== staff.role) {
    throw new AppError("You can't change your own role", 400);
  }

  if (data.email && data.email !== staff.email) {
    const dup = await prisma.admin.findUnique({ where: { email: data.email } });
    if (dup) throw new AppError("An account with this email already exists", 409);
  }

  return prisma.admin.update({
    where: { id: staffId },
    data: { name: data.name, email: data.email, role: data.role },
    select: staffSelect,
  });
};

// Deactivate / Reactivate — this is how a departed staff member's login
// access is actually revoked. It takes effect on their very next request,
// because every request is checked against the database.

export const setStaffActive = async (
  staffId: string,
  isActive: boolean,
  actingAdminId: string,
) => {
  const staff = await prisma.admin.findUnique({ where: { id: staffId } });
  if (!staff) throw new AppError("Staff account not found", 404);

  if (staffId === actingAdminId && !isActive) {
    throw new AppError("You can't deactivate your own account", 400);
  }

  return prisma.admin.update({
    where: { id: staffId },
    data: { isActive },
    select: staffSelect,
  });
};

// Reset a staff member's password directly, on their behalf — no email
// flow, no "current password" check, since the Owner is acting for them,
// not as them.

export const resetStaffPassword = async (staffId: string, newPassword: string) => {
  const staff = await prisma.admin.findUnique({ where: { id: staffId } });
  if (!staff) throw new AppError("Staff account not found", 404);

  if (newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.admin.update({ where: { id: staffId }, data: { passwordHash } });
};