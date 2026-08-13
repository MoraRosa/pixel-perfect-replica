import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { copy } from "@/lib/copy";
import { formatDateRange } from "@/lib/labels";
import { marketOccurrencesQuery, marketQuery } from "@/lib/queries";
import { ErrorMessage, PageShell, StatusMessage } from "@/components/page-shell";

export const Route = createFileRoute("/markets/$marketId")({
  head: () => ({
    meta: [
      { title: "Market days - Market Ledger" },
      {
        name: "description",
        content:
          "See scheduled market days and vendor-reported signals for this market.",
      },
      { property: "og:title", content: "Market days - Market Ledger" },
      {
        property: "og:description",
        content:
          "See scheduled market days and vendor-reported signals for this market.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketPage,
});

function MarketPage() {
  const { marketId } = Route.useParams();
  const market = useQuery(marketQuery(marketId));
  const occurrences = useQuery(marketOccurrencesQuery(marketId));

  return (
    <PageShell>
      <Link
        to="/"
        className="rounded-sm text-sm text-muted-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {copy.market.backToMarkets}
      </Link>

      {market.isPending ? (
        <div className="mt-4">
          <StatusMessage>{copy.markets.loading}</StatusMessage>
        </div>
      ) : null}
      {market.isError ? (
        <div className="mt-4">
          <ErrorMessage>{copy.markets.error}</ErrorMessage>
        </div>
      ) : null}

      {market.data ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">
            {market.data.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {market.data.city}, {market.data.provinceState}
          </p>
          {market.data.organizerName ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {copy.market.organizer}: {market.data.organizerName}
            </p>
          ) : null}
        </>
      ) : null}

      <h2 className="mt-8 text-lg font-semibold">{copy.market.occurrencesTitle}</h2>
      <ul className="mt-3 space-y-3">
        {occurrences.data && occurrences.data.length === 0 ? (
          <li>
            <StatusMessage>{copy.market.occurrencesEmpty}</StatusMessage>
          </li>
        ) : null}
        {occurrences.data?.map((occurrence) => (
          <li key={occurrence.id} className="rounded-lg border border-border p-4">
            <p className="text-sm font-medium">
              {formatDateRange(occurrence.startDatetime, occurrence.endDatetime)}
            </p>
            <Link
              to="/occurrences/$occurrenceId"
              params={{ occurrenceId: occurrence.id }}
              className="mt-2 inline-flex rounded-sm text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copy.occurrence.signalsTitle}
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
