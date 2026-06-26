"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";

interface Activity {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
}

const actionLabels: Record<string, string> = {
  register: "Account Created",
  login: "Signed In",
  logout: "Signed Out",
  email_verified: "Email Verified",
  password_changed: "Password Changed",
  password_reset: "Password Reset",
  profile_updated: "Profile Updated",
  admin_delete_user: "Deleted User",
  admin_update_role: "Updated User Role",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    fetch("/api/activity?limit=10")
      .then((r) => r.json())
      .then((d) => setActivities(d.activities || []))
      .catch(() => {});
  }, []);

  if (!user) return null;

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening with your account</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Account Type</p>
          <p className="text-lg font-semibold mt-1 capitalize">{user.role}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Email Status</p>
          <p className="text-lg font-semibold mt-1">
            <span className={`inline-flex items-center gap-1.5 ${user.emailVerified ? "text-green-600" : "text-amber-600"}`}>
              <span className={`w-2 h-2 rounded-full ${user.emailVerified ? "bg-green-500" : "bg-amber-500"}`} />
              {user.emailVerified ? "Verified" : "Pending"}
            </span>
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Recent Activity</p>
          <p className="text-lg font-semibold mt-1">{activities.length} events</p>
        </div>
      </div>

      {/* Activity log */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Recent Activity</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {activities.length === 0 ? (
            <p className="px-5 py-8 text-center text-gray-400">No activity yet</p>
          ) : (
            activities.map((a) => (
              <div key={a.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {actionLabels[a.action] || a.action}
                  </p>
                  {a.details && <p className="text-xs text-gray-500">{a.details}</p>}
                </div>
                <time className="text-xs text-gray-400 whitespace-nowrap">
                  {new Date(a.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
