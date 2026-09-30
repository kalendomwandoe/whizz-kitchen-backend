export type VerificationTokenType = "EMAIL_VERIFICATION" | "PASSWORD_RESET";

export interface VerificationToken {
  id: string;
  customerId: string;
  tokenHash: string;
  type: VerificationTokenType;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}