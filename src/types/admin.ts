export type AdminRole = "OWNER" | "STAFF";

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdById: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminJwtPayload {
  type: "admin";
  id: string;
  email: string;
  role: AdminRole;
}

export interface AdminLoginInput {
  email: string;
  password: string;
}

export interface AdminAuthResult {
  admin: Admin;
  token: string;
}

export interface UpdateAdminProfileInput {
  name?: string;
  email?: string;
}

export interface ChangeAdminPasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ResetAdminPasswordInput {
  token: string;
  newPassword: string;
}

// Owner-only: creating a new staff account
export interface CreateStaffInput {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
}

export interface UpdateStaffInput {
  name?: string;
  email?: string;
  role?: AdminRole;
}

export interface StaffFilters {
  search?: string;
}