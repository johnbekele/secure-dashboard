"use client";

import { useAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Account Information</h2>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">User ID</span>
            <span className="text-sm font-mono text-gray-700">{user.id.slice(0, 8)}...</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Role</span>
            <span className="text-sm font-medium capitalize text-gray-700">{user.role}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Email Verified</span>
            <span className={`text-sm font-medium ${user.emailVerified ? "text-green-600" : "text-amber-600"}`}>
              {user.emailVerified ? "Yes" : "No"}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-sm text-gray-500">Member Since</span>
            <span className="text-sm text-gray-700">
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-2">Security</h2>
        <p className="text-sm text-gray-500 mb-4">Manage your security preferences</p>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">Password</p>
              <p className="text-xs text-gray-500">Last changed: Unknown</p>
            </div>
            <a href="/dashboard/profile" className="text-sm text-primary-600 hover:underline">
              Change
            </a>
          </div>
          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">Two-Factor Authentication</p>
              <p className="text-xs text-gray-500">Add an extra layer of security</p>
            </div>
            <span className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded">Coming Soon</span>
          </div>
          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">Active Sessions</p>
              <p className="text-xs text-gray-500">Manage your logged-in devices</p>
            </div>
            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">1 Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
