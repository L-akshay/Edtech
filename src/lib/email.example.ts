/**
 * Email utility example
 * 
 * This is a reference implementation. Choose one of the following email services:
 * 
 * 1. Resend (Recommended for Next.js)
 *    npm install resend
 *    Docs: https://resend.com/docs/send-with-nodejs
 * 
 * 2. SendGrid
 *    npm install @sendgrid/mail
 *    Docs: https://docs.sendgrid.com/for-developers/sending-email/node-js-code-example
 * 
 * 3. Nodemailer (Generic SMTP)
 *    npm install nodemailer
 *    Docs: https://nodemailer.com/about/
 * 
 * 4. AWS SES
 *    npm install @aws-sdk/client-ses
 *    Docs: https://docs.aws.amazon.com/ses/latest/dg/send-email-nodejs.html
 */

// Example with Resend:
/*
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendContactEmail(data: {
  name: string
  email: string
  reason: string
  message: string
}) {
  try {
    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'noreply@quranmasteronline.com',
      to: process.env.CONTACT_EMAIL || 'info@quranmasteronline.com',
      replyTo: data.email,
      subject: `Contact Form: ${data.reason}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Reason:</strong> ${data.reason}</p>
        <p><strong>Message:</strong></p>
        <p>${data.message.replace(/\n/g, '<br>')}</p>
      `,
    })
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}
*/

// Example with SendGrid:
/*
import sgMail from '@sendgrid/mail'

sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

export async function sendContactEmail(data: {
  name: string
  email: string
  reason: string
  message: string
}) {
  const msg = {
    to: process.env.CONTACT_EMAIL || 'info@quranmasteronline.com',
    from: process.env.FROM_EMAIL || 'noreply@quranmasteronline.com',
    replyTo: data.email,
    subject: `Contact Form: ${data.reason}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${data.name}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Reason:</strong> ${data.reason}</p>
      <p><strong>Message:</strong></p>
      <p>${data.message.replace(/\n/g, '<br>')}</p>
    `,
  }

  try {
    await sgMail.send(msg)
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}
*/
