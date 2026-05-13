import { CardListSkeleton, StatsRowSkeleton } from "@/components/dashboard/LoadingSkeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border/80 bg-white/80 p-6 shadow-sm shadow-primary/5">
        <div className="h-4 w-28 rounded-full bg-muted" />
        <div className="mt-4 h-8 w-64 max-w-full rounded-full bg-muted" />
        <div className="mt-3 h-4 w-full max-w-lg rounded-full bg-muted" />
      </div>
      <StatsRowSkeleton />
      <CardListSkeleton count={3} />
    </div>
  );
}
