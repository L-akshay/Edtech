import { db as prisma } from "../src/lib/db";
import bcrypt from "bcryptjs";

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME;

  if (!email || !password || !name) {
    console.error("Missing SEED_ADMIN_* environment variables");
    process.exit(1);
  }

  const existingAdmin = await prisma.user.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    if (existingAdmin.role === "SUPER_ADMIN") {
      console.log(`Admin already exists: ${email}`);
      process.exit(0);
    } else {
      console.log(`Updating existing user to SUPER_ADMIN: ${email}`);
      await prisma.user.update({
        where: { email },
        data: { role: "SUPER_ADMIN" },
      });
      console.log(`User ${email} updated to SUPER_ADMIN`);
      process.exit(0);
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  console.log(`Successfully created SUPER_ADMIN: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
