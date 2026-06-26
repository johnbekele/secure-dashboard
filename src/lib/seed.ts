import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { hash } from "bcryptjs";
import { users } from "./schema";
import * as schema from "./schema";

async function seed() {
  const client = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  const db = drizzle(client, { schema });

  const adminPassword = await hash("Admin123!", 12);
  const userPassword = await hash("User1234!", 12);

  await db.insert(users).values([
    {
      id: crypto.randomUUID(),
      name: "Admin User",
      email: "admin@example.com",
      passwordHash: adminPassword,
      role: "admin",
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: crypto.randomUUID(),
      name: "Regular User",
      email: "user@example.com",
      passwordHash: userPassword,
      role: "user",
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  console.log("Seeded admin@example.com (Admin123!) and user@example.com (User1234!)");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
