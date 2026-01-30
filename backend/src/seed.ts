import bcrypt from "bcryptjs";
import prisma from "./config/db";

async function main() {
  const password = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@stylema.com" },
    update: {},
    create: {
      email: "admin@stylema.com",
      password,
      name: "Administrador",
      role: "ADMIN",
    },
  });

  console.log("Admin user created:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
