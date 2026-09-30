import { randomBytes, createHash } from "crypto";

export const generateRawToken = (): string => randomBytes(32).toString("hex");

// SHA-256
export const hashToken = (rawToken: string): string =>
  createHash("sha256").update(rawToken).digest("hex");
