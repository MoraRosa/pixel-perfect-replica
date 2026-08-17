import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isReportingWindowOpen } from "@market-ledger/domain";
import { copy } from "@/lib/copy";
import { enumLabels, formatDateRange } from "@/lib/labels";
import { occurrenceQuery, occurrenceSignalsQuery } from "@/lib/queries";
import { useSession } from "@/hooks/use-session";
import { ErrorMessage, PageShell, StatusMessage } from "@/components/page-shell";
import { SignalTally } from "@/components/signal-tally";
import { VendorReportForm } from "@/components/vendor-report-form";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/occurrences/$occurrenceId")({
  head: () => ({
    meta: [
      { title: "Market day signals - Market Ledger" },
      {
        name: "description",
        content:
          "Anonymized vendor reports for a single market day: traffic, sales, organizer quality and weather impact.",
      },
      { property: "og:title", content: "Market day signals - Market Ledger" },
      {
        property: "og:description",
        content:
          "Anonymized vendor reports for a single market day: traffic, sales, organizer quality and weather impact.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OccurrencePage,
});

const tallyFields = [
  "footTraffic",
  "salesOutcome",
  "organizerQuality",
  "advertising",
  "weatherImpact",
  "vendorCategory",
] as const;

function OccurrencePage() {
  const { occurrenceId } = Route.useParams();
  const queryClient = useQueryClient();
  const occurrence = useQuery(occurrenceQuery(occurrenceId));
  const signals = useQuery(occurrenceSignalsQuery(occurrenceId));
  const session = useSession();

  const windowOpen = occurrence.data
    ? isReportingWindowOpen(
        {
          vendorReportsOpenAt: occurrence.data.vendorReportsOpenAt
            ? new Date(occurrence.data.vendorReportsOpenAt)
            : null,
          vendorReportsCloseAt: occurrence.data.vendorReportsCloseAt
            ? new Date(occurrence.data.vendorReportsCloseAt)
            : null,
        },
        new Date(),
      )
    : false;

  return (
    <PageShell>
      {occurrence.data ? (
        <Link
          to="/markets/$marketId"
          params={{ marketId: occurrence.data.marketId }}
          className="rounded-sm text-sm text-muted-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {copy.occurrence.backToMarket}
        </Link>
      ) : null}

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        {copy.occurrence.signalsTitle}
      </h1>
      {occurrence.data ? (
        <p className="mt-1 text-sm text-muted-foreground">
          {formatDateRange(
            occurrence.data.startDatetime,
            occurrence.data.endDatetime,
          )}
        </p>
      ) : null}
      {occurrence.isError ? (
        <div className="mt-4">
          <ErrorMessage>{copy.markets.error}</ErrorMessage>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {signals.isPending ? <StatusMessage>{copy.markets.loading}</StatusMessage> : null}
        {signals.data && signals.data.totalReports === 0 ? (
          <StatusMessage>{copy.occurrence.signalsEmpty}</StatusMessage>
        ) : null}
        {signals.data && signals.data.totalReports > 0 ? (
          <>
            <p className="text-sm text-muted-foreground">
              {copy.occurrence.reportCount(signals.data.totalReports)}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {tallyFields.map((field) => (
                <SignalTally
                  key={field}
                  title={copy.fields[field]}
                  tally={signals.data[field]}
                  labels={enumLabels[field]}
                  total={signals.data.totalReports}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className="mt-8">
        <p className="mb-3 text-sm text-muted-foreground">
          {windowOpen ? copy.occurrence.windowOpen : copy.occurrence.windowClosed}
        </p>
        {windowOpen ? <ReportSection occurrenceId={occurrenceId} /> : null}
      </div>
    </PageShell>
  );
}

function ReportSection({ occurrenceId }: { occurrenceId: string }) {
  const queryClient = useQueryClient();
  const session = useSession();

  if (session.isPending) {
    return <StatusMessage>{copy.auth.signingIn}</StatusMessage>;
  }

  if (!session.data?.user) {
    return (
      <div className="space-y-3">
        <StatusMessage>{copy.auth.signInToReport}</StatusMessage>
        <Button asChild>
          <Link to="/auth/login">{copy.auth.signIn}</Link>
        </Button>
      </div>
    );
  }

  return (
    <VendorReportForm
      occurrenceId={occurrenceId}
      onSubmitted={() => {
        void queryClient.invalidateQueries({
          queryKey: ["occurrence", occurrenceId, "signals"],
        });
      }}
    />
  );
}
