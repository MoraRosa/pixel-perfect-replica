import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { copy } from "@/lib/copy";

/**
 * Shared page chrome. Pure render layer: no data access, no business
 * rules, no hardcoded copy.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-baseline gap-3 px-4 py-4">
          <Link
            to="/"
            className="rounded-sm text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copy.app.name}
          </Link>
          <p className="text-sm text-muted-foreground">{copy.app.tagline}</p>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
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
