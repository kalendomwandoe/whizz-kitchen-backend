import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const defaultFromEmail = process.env.RESEND_FROM_EMAIL;

if (!apiKey) throw new Error("RESEND_API_KEY is not set");
if (!defaultFromEmail) throw new Error("RESEND_FROM_EMAIL is not set");

const resend = new Resend(apiKey);

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  from?: string;
}

export const sendEmail = async (input: SendEmailInput): Promise<void> => {
  const { error } = await resend.emails.send({
    from: input.from ?? defaultFromEmail,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });

  if (error) {
    throw new Error(`Failed to send email via Resend: ${error.message}`);
  }
};

export interface SendPdfEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachmentFilename: string;
  attachmentBuffer: Buffer;
  from?: string;
}

export const sendPdfEmail = async (input: SendPdfEmailInput): Promise<void> => {
  const { error } = await resend.emails.send({
    from: input.from ?? defaultFromEmail,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    attachments: [
      {
        filename: input.attachmentFilename,
        content: input.attachmentBuffer,
      },
    ],
  });

  if (error) {
    throw new Error(`Failed to send email via Resend: ${error.message}`);
  }
};