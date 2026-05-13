export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="islamic-pattern flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary/10 to-transparent" />
      <div className="relative w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
