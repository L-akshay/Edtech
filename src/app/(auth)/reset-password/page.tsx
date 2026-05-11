import { db } from "@/lib/db";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { hashToken } from "@/lib/tokens";

export default async function ResetPasswordPage(props: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await props.searchParams;
  const token = params.token;

  if (!token) {
    return (
      <AuthCard title="Invalid Link" description="The password reset link is invalid or missing.">
        <div className="text-center mt-4">
          <Button asChild className="btn-dark">
            <Link href="/forgot-password">Request a new link</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  const resetToken = await db.passwordResetToken.findUnique({
    where: { token: hashToken(token) },
  });

  if (!resetToken || resetToken.used || resetToken.expiresAt < new Date()) {
    return (
      <AuthCard title="Link Expired" description="This password reset link is invalid, has already been used, or has expired.">
        <div className="text-center mt-4">
          <Button asChild className="btn-dark">
            <Link href="/forgot-password">Request a new link</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard 
      title="Set New Password" 
      description="Please enter your new password below"
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
