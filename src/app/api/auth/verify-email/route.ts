import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.verifyToken, token))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "Invalid or expired verification token" }, { status: 400 });
    }

    await db
      .update(users)
      .set({ emailVerified: true, verifyToken: null, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    await logActivity(user.id, "email_verified", "Email address verified");

    return NextResponse.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    console.error("Verify email error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
