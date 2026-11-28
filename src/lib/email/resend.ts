import { Resend } from "resend";
import type { Env } from "@/types/env";

type SendPasswordResetEmailInput = {
  to: string;
  resetUrl: string;
};

export async function sendPasswordResetEmail(
  env: Env,
  input: SendPasswordResetEmailInput
): Promise<void> {
  if (!env.RESEND_API_KEY) {
    throw new Error("Email service is not configured");
  }

  const from = env.EMAIL_FROM;

  if (!from) {
    throw new Error("Email sender is not configured");
  }

  const resend = new Resend(env.RESEND_API_KEY);

  const { error } = await resend.emails.send({
    from,
    to: [input.to],
    subject: "Reset your Capibridge password",
    html: [
      "<p>You requested a password reset for your Capibridge account.</p>",
      `<p><a href="${input.resetUrl}">Reset your password</a></p>`,
      "<p>This link expires in 60 minutes and can be used once.</p>",
      "<p>If you did not request this, you can safely ignore this email.</p>"
    ].join("")
  });

  if (error) {
    throw new Error("Unable to send password reset email");
  }
}