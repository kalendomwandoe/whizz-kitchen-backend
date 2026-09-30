// Run manually, once per environment: npx tsx prisma/seed.ts
// This is the ONLY way an OWNER account is ever created — it bypasses
// the API and every auth check entirely, since nothing exists yet to
// check against. Never turn this logic into an HTTP endpoint.

import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/constants/index.ts";

const SALT_ROUNDS = 12;

async function main() {
  const email = process.env.SEED_OWNER_EMAIL;
  const password = process.env.SEED_OWNER_PASSWORD;
  const name = process.env.SEED_OWNER_NAME ?? "Owner";

  if (!email || !password) {
    throw new Error(
      "Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD in .env before seeding",
    );
  }

  const existing = await prisma.admin.findUnique({ where: { email } });
  if (existing) {
    console.log(`Owner already exists: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const owner = await prisma.admin.create({
    data: { name, email, passwordHash, role: "OWNER", isActive: true },
  });

  console.log(`Owner created: ${owner.email}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });