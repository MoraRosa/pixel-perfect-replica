import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { AdminSummaryDto } from "@market-ledger/api-client";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@market-ledger/ui";
import { api } from "@/lib/api";
import { copy } from "@/lib/copy";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${copy.dashboard.title} - ${copy.app.name}` },
      { name: "description", content: copy.dashboard.description },
      { property: "og:title", content: `${copy.dashboard.title} - ${copy.app.name}` },
      { property: "og:description", content: copy.dashboard.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

const CARDS: ReadonlyArray<{ key: keyof AdminSummaryDto; label: string }> = [
  { key: "totalMarkets", label: copy.dashboard.totalMarkets },
  { key: "upcomingOccurrences", label: copy.dashboard.upcomingOccurrences },
  { key: "recentReports", label: copy.dashboard.pendingReports },
  { key: "totalUsers", label: copy.dashboard.totalUsers },
];

/**
 * Admin-only data: fetched from the component (never a loader) because
 * prerender has no session and the endpoint requires the admin role.
 */
function DashboardPage() {
  const summary = useQuery({
    queryKey: ["admin", "summary"],
    queryFn: () => api.getAdminSummary(),
    retry: false,
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.dashboard.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{copy.dashboard.description}</p>
      {summary.isError ? (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {copy.dashboard.loadError}
        </p>
      ) : null}
      <div
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-busy={summary.isPending}
      >
        {CARDS.map(({ key, label }) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              <CardDescription className="text-2xl font-semibold text-foreground">
                {summary.data ? (
                  summary.data[key]
                ) : summary.isPending ? (
                  <Skeleton className="h-8 w-16">
                    <span className="sr-only">{copy.dashboard.loading}</span>
                  </Skeleton>
                ) : (
                  "-"
                )}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
