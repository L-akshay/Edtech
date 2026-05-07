import { Resend } from "resend";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY || "fallback_key");

export async function POST(req: Request) {
  const { name, email, message } = await req.json();

  await resend.emails.send({
    // from: "enquiry@yourdomain.com",  // must be verified in Resend
    from: "onboarding@resend.dev",
    to: "ayanalikhan154@gmail.com",
    subject: `Enquiry from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
  });

  return NextResponse.json({ success: true });
}