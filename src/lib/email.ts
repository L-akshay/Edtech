import "server-only";
import { Resend } from "resend";

let resendClient: Resend | null = null;

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.FROM_EMAIL || "noreply@quranmasteronline.com";

  if (!apiKey) {
    console.warn("RESEND_API_KEY is not set. Skipping email send to:", to);
    console.warn("Email subject:", subject);
    console.warn("Email text content:", text);
    return false;
  }

  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }

  try {
    const data = await resendClient.emails.send({
      from: `QuranLearn <${fromEmail}>`,
      to,
      subject,
      html,
      text,
    });

    return !!data.data;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
}
