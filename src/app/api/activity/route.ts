import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { activityLogs } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "20"), 100);

    // Admins can view any user's activity
    const targetUserId =
      session.role === "admin"
        ? url.searchParams.get("userId") || session.userId
        : session.userId;

    const logs = await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, targetUserId))
      .orderBy(desc(activityLogs.createdAt))
      .limit(limit);

    return NextResponse.json({ activities: logs });
  } catch (error) {
    console.error("Activity error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
