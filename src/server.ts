import "dotenv/config";
import { prisma } from "./constants/index.ts";
import app from "./index.ts";

const PORT = process.env.PORT ?? 3000;

async function main() {
  // Verify DB connection before accepting traffic
  await prisma.$connect();
  console.log("✅ Database connected");

  app.listen(PORT, () => {
    console.log(`🧑🏾‍🍳 WhizzKitchen API running on http://localhost:${PORT}`);
  });
}

main().catch(async (err) => {
  console.error("❌ Failed to start server:", err);
  await prisma.$disconnect();
  process.exit(1);
});
