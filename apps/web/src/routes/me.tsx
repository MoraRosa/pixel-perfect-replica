import { createFileRoute, Link } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { useSession } from "@/hooks/use-session";
import { PageShell, StatusMessage } from "@/components/page-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/me")({
  head: () => ({
    meta: [
      { title: "Your profile - Market Ledger" },
      { name: "description", content: copy.auth.profileDescription },
      { property: "og:title", content: "Your profile - Market Ledger" },
      { property: "og:description", content: copy.auth.profileDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const session = useSession();
  const user = session.data?.user;

  return (
    <PageShell>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.auth.profileTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{copy.auth.profileDescription}</p>

      {session.isPending ? (
        <div className="mt-6">
          <StatusMessage>{copy.auth.signingIn}</StatusMessage>
        </div>
      ) : null}

      {!session.isPending && user ? (
        <div className="mt-6 space-y-3 rounded-lg border border-border p-4">
          <p className="text-sm">
            <span className="font-medium">{copy.auth.name}:</span> {user.name ?? "-"}
          </p>
          <p className="text-sm">
            <span className="font-medium">{copy.auth.email}:</span> {user.email}
          </p>
        </div>
      ) : null}

      {!session.isPending && !user ? (
        <div className="mt-6">
          <StatusMessage>{copy.auth.signInToViewProfile}</StatusMessage>
          <Button asChild className="mt-4">
            <Link to="/auth/login">{copy.auth.signIn}</Link>
          </Button>
        </div>
      ) : null}
    </PageShell>
  );
}
