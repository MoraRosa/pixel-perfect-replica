import type { ReactNode } from "react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { copy } from "@/lib/copy";
import { authClient } from "@/lib/auth";
import { useSession } from "@/hooks/use-session";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shared page chrome. Pure render layer: no data access, no business
 * rules, no hardcoded copy.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-baseline gap-3">
            <Link
              to="/"
              className="rounded-sm text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copy.app.name}
            </Link>
            <p className="hidden text-sm text-muted-foreground sm:block">{copy.app.tagline}</p>
          </div>
          <AuthNav />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}

function AuthNav() {
  const session = useSession();
  const queryClient = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);

  if (session.isPending) {
    return <Skeleton className="h-4 w-24" aria-hidden="true" />;
  }

  const user = session.data?.user;

  const handleSignOut = async () => {
    setSigningOut(true);
    const { error } = await authClient.signOut();
    setSigningOut(false);
    if (error) {
      toast.error(copy.auth.signOutError);
      return;
    }
    void queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
    toast.success(copy.auth.signOutSuccess);
  };

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          to="/me"
          className="rounded-sm text-sm font-medium text-foreground hover:text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {user.name ?? user.email}
        </Link>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          className="rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
        >
          {signingOut ? copy.auth.signingOut : copy.auth.signOut}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        to="/auth/login"
        className="rounded-sm text-sm font-medium text-foreground hover:text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {copy.auth.signIn}
      </Link>
      <Link
        to="/auth/register"
        className="rounded-sm text-sm font-medium text-primary hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {copy.auth.signUp}
      </Link>
    </div>
  );
}

export function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-md bg-muted px-4 py-3 text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-md border border-destructive px-4 py-3 text-sm text-destructive"
    >
      {children}
    </p>
  );
}
