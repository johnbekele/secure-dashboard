"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";

function ResetForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  return (
    <AuthForm
      title="Reset your password"
      subtitle="Enter your new password below"
      fields={[
        { name: "password", label: "New Password", type: "password", placeholder: "Min 8 chars, uppercase, lowercase, number" },
      ]}
      submitLabel="Reset Password"
      onSubmit={async (data) => {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, password: data.password }),
        });
        return res.json();
      }}
      footer={
        <Link href="/login" className="text-primary-600 hover:underline">
          Back to sign in
        </Link>
      }
    />
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ResetForm />
    </Suspense>
  );
}
