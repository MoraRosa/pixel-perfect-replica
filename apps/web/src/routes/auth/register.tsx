import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";
import { signUpSchema, type SignUpInput } from "@/lib/auth-schemas";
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

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Create account - Market Ledger" },
      { name: "description", content: copy.auth.signUpDescription },
      { property: "og:title", content: "Create account - Market Ledger" },
      { property: "og:description", content: copy.auth.signUpDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
  });

  const mutation = useMutation({
    mutationFn: async (values: SignUpInput) => {
      const { error } = await authClient.signUp.email({
        email: values.email,
        password: values.password,
        name: values.name,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
      toast.success(copy.auth.signUpSuccess);
      navigate({ to: "/me" });
    },
    onError: () => {
      toast.error(copy.auth.signUpError);
    },
  });

  return (
    <PageShell>
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle>{copy.auth.signUpTitle}</CardTitle>
          <CardDescription>{copy.auth.signUpDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
            className="space-y-4"
            aria-label={copy.auth.signUpTitle}
          >
            <div className="space-y-2">
              <Label htmlFor="name">{copy.auth.name}</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                {...form.register("name")}
              />
              {form.formState.errors.name ? (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              ) : null}
            </div>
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
                autoComplete="new-password"
                {...form.register("password")}
              />
              {form.formState.errors.password ? (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" disabled={mutation.isPending} className="w-full">
              {mutation.isPending ? copy.auth.signingUp : copy.auth.signUp}
            </Button>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            {copy.auth.hasAccount}{" "}
            <Link
              to="/auth/login"
              className="font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copy.auth.signInLink}
            </Link>
          </p>
        </CardContent>
      </Card>
    </PageShell>
  );
}
