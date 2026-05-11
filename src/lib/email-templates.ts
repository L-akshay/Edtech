import "server-only";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function passwordResetEmail(name: string, resetUrl: string) {
  const subject = "Reset your QuranLearn password";
  const safeName = escapeHtml(name);
  const safeResetUrl = escapeHtml(resetUrl);
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0a0a0a; font-weight: 400;">Reset your password</h2>
      <p>Hello ${safeName},</p>
      <p>We received a request to reset the password for your QuranLearn account.</p>
      <p style="margin: 30px 0;">
        <a href="${safeResetUrl}" style="background-color: #0a0a0a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 9999px; font-weight: 600; display: inline-block;">Reset Password</a>
      </p>
      <p>If you didn't request a password reset, you can safely ignore this email.</p>
      <p>This link will expire in 1 hour.</p>
      <p style="margin-top: 40px; font-size: 14px; color: #6b6b6b;">
        Best regards,<br>
        The QuranLearn Team
      </p>
    </div>
  `;

  const text = `
    Reset your password
    
    Hello ${name},
    
    We received a request to reset the password for your QuranLearn account.
    
    Please copy and paste the following link into your browser to reset your password:
    ${resetUrl}
    
    If you didn't request a password reset, you can safely ignore this email.
    This link will expire in 1 hour.
    
    Best regards,
    The QuranLearn Team
  `;

  return { subject, html, text };
}

export function newUserCredentialsEmail({
  name,
  email,
  tempPassword,
  loginUrl,
  role,
}: {
  name: string;
  email: string;
  tempPassword?: string;
  loginUrl: string;
  role: string;
}) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeLoginUrl = escapeHtml(loginUrl);
  const safeTempPassword = tempPassword ? escapeHtml(tempPassword) : "";
  const isTeacher = role === "TEACHER";
  const isStudent = role === "STUDENT";
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  let roleIntro = "";
  if (isTeacher) {
    roleIntro = "As a teacher, you can manage your schedule and interact with your students directly from your dashboard.";
  } else if (isStudent) {
    roleIntro = "You will be automatically enrolled in your courses by an administrator. Check your dashboard for your learning schedule.";
  } else if (isAdmin) {
    roleIntro = "You have been granted administrator access to manage the platform.";
  }

  const subject = "Welcome to QuranLearn - Your Account Details";
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0a0a0a; font-weight: 400;">Welcome to QuranLearn!</h2>
      <p>Hello ${safeName},</p>
      <p>An account has been created for you on the QuranLearn platform.</p>
      <p>${roleIntro}</p>
      
      <div style="background-color: #f4f4f5; padding: 16px; border-radius: 8px; margin: 24px 0;">
        <p style="margin: 0 0 8px 0;"><strong>Login URL:</strong> <a href="${safeLoginUrl}">${safeLoginUrl}</a></p>
        <p style="margin: 0 0 8px 0;"><strong>Email:</strong> ${safeEmail}</p>
        ${tempPassword ? `<p style="margin: 0;"><strong>Temporary Password:</strong> <code style="background: #e4e4e7; padding: 2px 4px; border-radius: 4px;">${safeTempPassword}</code></p>` : ""}
      </div>
      
      ${tempPassword ? `<p style="color: #dc2626; font-size: 14px;"><strong>Important:</strong> Please log in and change your password immediately from your account settings.</p>` : ""}
      
      <p style="margin-top: 40px; font-size: 14px; color: #6b6b6b;">
        Best regards,<br>
        The QuranLearn Team
      </p>
    </div>
  `;

  const text = `
    Welcome to QuranLearn!
    
    Hello ${name},
    
    An account has been created for you on the QuranLearn platform.
    ${roleIntro}
    
    Login details:
    Login URL: ${loginUrl}
    Email: ${email}
    ${tempPassword ? `Temporary Password: ${tempPassword}\n\nImportant: Please log in and change your password immediately.` : ""}
    
    Best regards,
    The QuranLearn Team
  `;

  return { subject, html, text };
}
