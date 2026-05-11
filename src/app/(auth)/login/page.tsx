import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthCard } from "@/components/auth/AuthCard";
import { dashboardPathForRole } from "@/lib/callback-url";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    redirect(dashboardPathForRole(session.user.role));
  }

  return (
    <AuthCard 
      title="Welcome Back" 
      description="Sign in to your QuranLearn account"
    >
      <LoginForm />
    </AuthCard>
  );
}
