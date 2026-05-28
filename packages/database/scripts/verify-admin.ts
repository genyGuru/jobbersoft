import bcrypt from "bcryptjs";
import { prisma } from "../src/index";

async function main() {
  const email = "admin@jobbersoft.com";
  const user = await prisma.user.findUnique({ where: { email } });

  console.log("DATABASE_URL:", process.env.DATABASE_URL);
  console.log("User found:", !!user);

  if (!user) {
    console.log("No admin user — run: npm run db:seed");
    return;
  }

  const ok = await bcrypt.compare("admin123", user.passwordHash);
  console.log("Password 'admin123' matches:", ok);
  console.log("Hash prefix:", user.passwordHash.slice(0, 7));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
