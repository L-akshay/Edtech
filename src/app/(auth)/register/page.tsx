import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthCard } from "@/components/auth/AuthCard";
import { dashboardPathForRole } from "@/lib/callback-url";

export default async function RegisterPage() {
  const session = await auth();

  if (session?.user) {
    redirect(dashboardPathForRole(session.user.role));
  }

  return (
    <AuthCard 
      title="Create an Account" 
      description="Join QuranLearn to start your journey"
    >
      <RegisterForm />
    </AuthCard>
  );
}
