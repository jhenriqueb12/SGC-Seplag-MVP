import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const sector = await prisma.sector.upsert({
    where: { name: "Administração" },
    update: {},
    create: { name: "Administração" }
  });
  const email = (process.env.ADMIN_EMAIL || "admin@sgc.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@123456";
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Administrador do Sistema",
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: UserRole.ADMIN,
      sectorId: sector.id
    }
  });
}

main().finally(async () => prisma.$disconnect());
