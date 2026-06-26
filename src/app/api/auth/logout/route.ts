import { NextResponse } from "next/server";
import { clearSession, getSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function POST() {
  try {
    const session = await getSession();
    if (session) {
      await logActivity(session.userId, "logout", "User logged out");
    }
    await clearSession();
    return NextResponse.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
