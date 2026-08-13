/**
 * Renders one aggregated enum tally as an accessible distribution list.
 * Presentation only: aggregation happens in the domain layer.
 */
export function SignalTally({
  title,
  tally,
  labels,
  total,
}: {
  title: string;
  tally: Record<string, number>;
  labels: Record<string, string>;
  total: number;
}) {
  const entries = Object.entries(tally).filter(([, count]) => count > 0);
  if (entries.length === 0) return null;

  return (
    <section className="rounded-lg border border-border p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <dl className="mt-3 space-y-2">
        {entries.map(([value, count]) => {
          const percent = total === 0 ? 0 : Math.round((count / total) * 100);
          return (
            <div key={value} className="grid grid-cols-[9rem_1fr_3rem] items-center gap-3">
              <dt className="text-sm text-muted-foreground">{labels[value] ?? value}</dt>
              <dd
                className="h-2 rounded-full bg-muted"
                role="img"
                aria-label={`${labels[value] ?? value}: ${percent} percent`}
              >
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${percent}%` }}
                />
              </dd>
              <dd className="text-right text-sm tabular-nums">{percent}%</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
