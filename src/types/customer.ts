export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomerJwtPayload {
  id: string;
  type: "customer";
  email: string;
}

export interface RegisterCustomerInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginCustomerInput {
  email: string;
  password: string;
}

export interface UpdateCustomerProfileInput {
  name?: string;
  phone?: string;
  email?:string
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface VerifyEmailInput {
  token: string;
}

export interface RequestPasswordResetInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

export interface CustomerAuthResult {
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    createdAt: Date;
  };
  token: string;
}