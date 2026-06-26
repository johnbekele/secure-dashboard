import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secure Dashboard",
  description: "A secure user dashboard with authentication and role-based access control",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
