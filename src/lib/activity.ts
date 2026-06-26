import { db } from "./db";
import { activityLogs } from "./schema";
import { generateId } from "./auth";

export async function logActivity(
  userId: string,
  action: string,
  details?: string,
  ipAddress?: string
) {
  await db.insert(activityLogs).values({
    id: generateId(),
    userId,
    action,
    details,
    ipAddress,
    createdAt: new Date(),
  });
}
