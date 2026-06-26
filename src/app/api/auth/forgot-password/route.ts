import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { forgotPasswordSchema } from "@/lib/validators";
import { generateToken } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
    }

    // Always return success to prevent email enumeration
    const successMsg = { message: "If an account exists with that email, a reset link has been sent." };

    const [user] = await db.select().from(users).where(eq(users.email, result.data.email)).limit(1);
    if (!user) {
      return NextResponse.json(successMsg);
    }

    const resetToken = generateToken();
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db
      .update(users)
      .set({ resetToken, resetTokenExpiry: expiry, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    await sendPasswordResetEmail(user.email, resetToken);

    return NextResponse.json(successMsg);
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
