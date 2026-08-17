import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";
import { signInSchema, type SignInInput } from "@/lib/auth-schemas";
import { copy } from "@/lib/copy";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "Sign in - Market Ledger" },
      { name: "description", content: copy.auth.signInDescription },
      { property: "og:title", content: "Sign in - Market Ledger" },
      { property: "og:description", content: copy.auth.signInDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
  });

  const mutation = useMutation({
    mutationFn: async (values: SignInInput) => {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
      toast.success(copy.auth.signInSuccess);
      navigate({ to: "/me" });
    },
    onError: () => {
      toast.error(copy.auth.signInError);
    },
  });

  return (
    <PageShell>
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle>{copy.auth.signInTitle}</CardTitle>
          <CardDescription>{copy.auth.signInDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
            className="space-y-4"
            aria-label={copy.auth.signInTitle}
          >
            <div className="space-y-2">
              <Label htmlFor="email">{copy.auth.email}</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...form.register("email")}
              />
              {form.formState.errors.email ? (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{copy.auth.password}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...form.register("password")}
              />
              {form.formState.errors.password ? (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" disabled={mutation.isPending} className="w-full">
              {mutation.isPending ? copy.auth.signingIn : copy.auth.signIn}
            </Button>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            {copy.auth.noAccount}{" "}
            <Link
              to="/auth/register"
              className="font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copy.auth.createAccountLink}
            </Link>
          </p>
        </CardContent>
      </Card>
    </PageShell>
  );
}
