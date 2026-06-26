import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { registerSchema } from "@/lib/validators";
import { generateId, generateToken } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";
import { logActivity } from "@/lib/activity";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const id = generateId();
    const passwordHash = await hash(password, 12);
    const verifyToken = generateToken();

    await db.insert(users).values({
      id,
      name,
      email,
      passwordHash,
      verifyToken,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await sendVerificationEmail(email, verifyToken);
    await logActivity(id, "register", "Account created", req.headers.get("x-forwarded-for") || "unknown");

    return NextResponse.json(
      { message: "Registration successful. Please check your email to verify your account." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
