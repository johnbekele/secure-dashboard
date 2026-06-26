"use client";

import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <AuthForm
      title="Create an account"
      subtitle="Get started with Secure Dashboard"
      fields={[
        { name: "name", label: "Full Name", type: "text", placeholder: "John Doe" },
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
        { name: "password", label: "Password", type: "password", placeholder: "Min 8 chars, uppercase, lowercase, number" },
      ]}
      submitLabel="Create Account"
      onSubmit={async (data) => {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        return res.json();
      }}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="text-primary-600 hover:underline">
            Sign in
          </Link>
        </>
      }
    />
  );
}
