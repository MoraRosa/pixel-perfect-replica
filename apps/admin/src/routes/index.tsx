import { createFileRoute } from "@tanstack/react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@market-ledger/ui";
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

/**
 * Placeholder dashboard. Summary cards are wired to the admin API
 * endpoints in the next step of Phase 1.
 */
function DashboardPage() {
  const cards = [
    copy.dashboard.totalMarkets,
    copy.dashboard.upcomingOccurrences,
    copy.dashboard.pendingReports,
    copy.dashboard.totalUsers,
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.dashboard.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{copy.dashboard.description}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((label) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              <CardDescription className="text-2xl font-semibold text-foreground">
                -
              </CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </div>
    </div>
  );
}
