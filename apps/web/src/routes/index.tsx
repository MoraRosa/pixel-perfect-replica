import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { copy } from "@/lib/copy";
import { marketsQuery } from "@/lib/queries";
import { ErrorMessage, PageShell, StatusMessage } from "@/components/page-shell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Market Ledger - Vendor signals for every market day" },
      { name: "description", content: copy.markets.description },
      { property: "og:title", content: "Market Ledger" },
      { property: "og:description", content: copy.markets.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketsPage,
});

function MarketsPage() {
  const { data, isPending, isError } = useQuery(marketsQuery);

  return (
    <PageShell>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.markets.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {copy.markets.description}
      </p>

      <div className="mt-6 space-y-3">
        {isPending ? <StatusMessage>{copy.markets.loading}</StatusMessage> : null}
        {isError ? <ErrorMessage>{copy.markets.error}</ErrorMessage> : null}
        {data && data.length === 0 ? (
          <StatusMessage>{copy.markets.empty}</StatusMessage>
        ) : null}
        {data?.map((market) => (
          <article key={market.id} className="rounded-lg border border-border p-4">
            <h2 className="text-base font-semibold">{market.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {market.city}, {market.provinceState}
            </p>
            <Link
              to="/markets/$marketId"
              params={{ marketId: market.id }}
              className="mt-3 inline-flex rounded-sm text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copy.markets.viewDates}
            </Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
