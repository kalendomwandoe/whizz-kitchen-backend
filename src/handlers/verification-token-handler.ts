import { prisma } from "../constants/index.ts";
import { generateRawToken, hashToken } from "../utils/verification-token.ts";
import { VerificationTokenType } from "../generated/prisma/enums.ts";
import { AppError } from "../utils/error-handler.ts";

interface TokenOwner {
  customerId?: string;
  adminId?: string;
}

// Exactly one of customerId/adminId must be set — this table serves both
// customers and admins, distinguished by which foreign key is populated.
export const issueVerificationToken = async (
  owner: TokenOwner,
  type: VerificationTokenType,
  expiryMs: number,
): Promise<string> => {
  if (!owner.customerId === !owner.adminId) {
    throw new Error(
      "issueVerificationToken requires exactly one of customerId or adminId",
    );
  }

  await prisma.verificationToken.deleteMany({
    where: { ...owner, type, consumedAt: null },
  });

  const rawToken = generateRawToken();
  console.log(rawToken)
  await prisma.verificationToken.create({
    data: {
      ...owner,
      type,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + expiryMs),
    },
  });
  //console.log(rawToken)
  return rawToken;
};

export const consumeVerificationToken = async (
  rawToken: string,
  type: VerificationTokenType,
) => {
  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
  });

  if (
    !record ||
    record.type !== type ||
    record.consumedAt ||
    record.expiresAt < new Date()
  ) {
    throw new AppError("Invalid or expired token", 400);
  }

  await prisma.verificationToken.update({
    where: { id: record.id },
    data: { consumedAt: new Date() },
  });

  return record; // caller checks whether .customerId or .adminId is set
};