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
    <Card className="mx-auto w-full max-w-md overflow-hidden border-border/80 bg-white/90 shadow-2xl shadow-primary/10">
      <div className="h-1.5 bg-gradient-to-r from-primary via-accent to-primary" />
      <CardHeader className="space-y-3 px-6 pt-8 text-center">
        {showLogo && (
          <div className="flex justify-center mb-2">
            <Link
              href="/"
              className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-accent/25 bg-accent/10 transition-all hover:-translate-y-0.5 hover:bg-accent/15"
            >
              <Image 
                src="/favicon.png" 
                alt="QuranLearn Logo" 
                width={56} 
                height={56} 
                className="mx-auto h-10 w-10"
              />
            </Link>
          </div>
        )}
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
          QuranLearn
        </p>
        <CardTitle className="font-serif text-3xl font-bold tracking-tight">
          {title}
        </CardTitle>
        {description && (
          <CardDescription className="mx-auto max-w-xs leading-6 text-muted-foreground">
            {description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="pb-8">
        {children}
      </CardContent>
    </Card>
  );
}
