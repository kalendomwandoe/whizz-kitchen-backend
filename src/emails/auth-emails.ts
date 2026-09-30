import { sendEmail } from "./email.ts";

const CUSTOMER_APP_URL = process.env.CUSTOMER_APP_URL;
if (!CUSTOMER_APP_URL) throw new Error("CUSTOMER_APP_URL is not set");

export const sendPasswordResetMessage = async (
  to: string,
  name: string,
  token: string,
) => {
  const link = `${CUSTOMER_APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  await sendEmail({
    to,
    subject: "Reset your Whizz Kitchen password",
    html: `
      <p>Hi ${name},</p>
      <p>Click below to reset your password. This link expires in 30 minutes and can only be used once.</p>
      <p><a href="${link}">Reset my password</a></p>
      <p style="color:#71717a; font-size:12px;">
        If you didn't request this, you can safely ignore this email — your password hasn't been changed.
      </p>
    `,
    text: `Hi ${name},\n\nWe received a request to reset your Whizz Kitchen password. Open this link to choose a new one (expires in 30 minutes, single use):\n\n${link}\n\nIf you didn't request this, you can safely ignore this email — your password hasn't been changed.`,
  });
};

export const sendVerificationMessage = async (
  to: string,
  name: string,
  token: string,
) => {
  const link = `${CUSTOMER_APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  await sendEmail({
    to,
    subject: "Verify your email — Whizz Kitchen",
    html: `
      <p>Hi ${name},</p>
      <p>Confirm your email address by clicking below. This link expires in 24 hours.</p>
      <p><a href="${link}">Verify my email</a></p>
    `,
    text: `Hi ${name},\n\nPlease confirm your email address to finish setting up your Whizz Kitchen account. This link expires in 24 hours:\n\n${link}`,
  });
};