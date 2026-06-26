"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  const router = useRouter();

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Sign in to your account"
      fields={[
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
        { name: "password", label: "Password", type: "password", placeholder: "Enter your password" },
      ]}
      submitLabel="Sign In"
      onSubmit={async (data) => {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) {
          router.push("/dashboard");
          return { message: "Redirecting..." };
        }
        return { error: result.error };
      }}
      footer={
        <>
          <Link href="/forgot-password" className="text-primary-600 hover:underline">
            Forgot password?
          </Link>
          {" · "}
          <Link href="/register" className="text-primary-600 hover:underline">
            Create account
          </Link>
        </>
      }
    />
  );
}
