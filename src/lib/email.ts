const RESEND_API_KEY = process.env.RESEND_API_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM || "onboarding@resend.dev";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

async function sendEmail(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    console.log(`[Email Preview] To: ${to}\nSubject: ${subject}\n${html}`);
    return { success: true, preview: true };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from: EMAIL_FROM, to, subject, html }),
  });

  if (!res.ok) {
    const error = await res.text();
    console.error("Email send failed:", error);
    return { success: false, error };
  }

  return { success: true };
}

export async function sendVerificationEmail(email: string, token: string) {
  const url = `${APP_URL}/verify-email?token=${token}`;
  return sendEmail(
    email,
    "Verify your email - Secure Dashboard",
    `
    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
      <h2>Verify Your Email</h2>
      <p>Click the button below to verify your email address:</p>
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px;">
        Verify Email
      </a>
      <p style="color: #666; margin-top: 16px; font-size: 14px;">
        Or copy this link: ${url}
      </p>
    </div>
    `
  );
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const url = `${APP_URL}/reset-password?token=${token}`;
  return sendEmail(
    email,
    "Reset your password - Secure Dashboard",
    `
    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
      <h2>Reset Your Password</h2>
      <p>Click the button below to reset your password. This link expires in 1 hour.</p>
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px;">
        Reset Password
      </a>
      <p style="color: #666; margin-top: 16px; font-size: 14px;">
        If you didn't request this, ignore this email.
      </p>
    </div>
    `
  );
}
