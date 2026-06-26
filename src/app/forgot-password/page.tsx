"use client";

import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function ForgotPasswordPage() {
  return (
    <AuthForm
      title="Forgot your password?"
      subtitle="Enter your email and we'll send a reset link"
      fields={[
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
      ]}
      submitLabel="Send Reset Link"
      onSubmit={async (data) => {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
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
