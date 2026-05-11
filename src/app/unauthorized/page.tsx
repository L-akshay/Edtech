import { AuthCard } from "@/components/auth/AuthCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <AuthCard 
        title="Unauthorized" 
        description="You don't have permission to access this page."
      >
        <div className="flex flex-col sm:flex-row gap-4 mt-6 justify-center">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/">Go home</Link>
          </Button>
          <form action="/logout" method="POST" className="w-full sm:w-auto">
            <Button type="submit" className="w-full btn-dark">
              Sign out
            </Button>
          </form>
        </div>
      </AuthCard>
    </div>
  );
}
