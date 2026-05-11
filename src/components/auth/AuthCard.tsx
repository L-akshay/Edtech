import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";

interface AuthCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  showLogo?: boolean;
}

export function AuthCard({ title, description, children, showLogo = true }: AuthCardProps) {
  return (
    <Card className="w-full max-w-md mx-auto shadow-lg border-muted">
      <CardHeader className="space-y-3 text-center">
        {showLogo && (
          <div className="flex justify-center mb-2">
            <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
              <Image 
                src="/favicon.png" 
                alt="QuranLearn Logo" 
                width={56} 
                height={56} 
                className="mx-auto"
              />
            </Link>
          </div>
        )}
        <CardTitle className="text-2xl font-semibold tracking-tight">{title}</CardTitle>
        {description && (
          <CardDescription className="text-muted-foreground">{description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}
