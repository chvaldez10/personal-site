"use client";
import { PublicLink } from "@/components/layout/PublicNavigation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { useAuthActions } from "@convex-dev/auth/react";
import { loginSchema, signupSchema } from "@/lib/validation/auth";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/buttons/button";
function OwnerLogin({ setupAvailable }: { setupAvailable: boolean }) {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [setup, setSetup] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = (setup ? signupSchema : loginSchema).safeParse(data);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setPending(true);
    try {
      const authenticated = await signIn(setup ? "owner-setup" : "password", {
        email: parsed.data.email,
        password: parsed.data.password,
        ...(setup
          ? { setupKey: String(data.setupKey ?? "").trim() }
          : { flow: "signIn" }),
      });
      if (authenticated.signingIn) {
        router.replace("/dashboard");
        router.refresh();
      } else setError("Sign-in could not be completed. Please try again.");
    } catch {
      setError(
        setup
          ? "Owner setup failed. Check your email, setup key, and password."
          : "Unable to sign in. Check your email and password.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={setup ? 12 : undefined}
            maxLength={128}
            autoComplete={setup ? "new-password" : "current-password"}
            aria-describedby={error ? "login-error" : undefined}
            aria-invalid={Boolean(error)}
          />
        </div>
        {setup && (
          <>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                maxLength={128}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="setupKey">Owner setup key</Label>
              <Input
                id="setupKey"
                name="setupKey"
                type="password"
                required
                autoComplete="off"
              />
            </div>
          </>
        )}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Please wait…" : setup ? "Create owner account" : "Login"}
        </Button>
      </fieldset>
      {setupAvailable && (
        <button
          type="button"
          disabled={pending}
          className="text-sm underline"
          onClick={() => {
            setSetup(!setup);
            setError("");
          }}
        >
          {setup ? "Back to login" : "Set up owner account"}
        </button>
      )}
      <p
        id="login-error"
        aria-live="polite"
        aria-atomic="true"
        className="text-sm text-destructive"
      >
        {error}
      </p>
    </form>
  );
}
function GoogleLogin({ failed }: { failed: boolean }) {
  const { signIn } = useAuthActions();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(
    failed ? "Unable to sign in. Choose your owner Google account." : "",
  );

  async function continueWithGoogle() {
    setError("");
    setPending(true);
    try {
      const redirectTo = new URL("/login?google=1", window.location.origin)
        .href;
      const result = await signIn("google", { redirectTo });
      if (result.redirect) return;
    } catch {
      // The login page reports the same failure for all rejected accounts.
    }
    setError("Unable to sign in. Choose your owner Google account.");
    setPending(false);
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full rounded-xl border-[#d9beb1] dark:border-border text-[#34251f] dark:text-foreground"
        disabled={pending}
        onClick={continueWithGoogle}
      >
        <FcGoogle aria-hidden="true" className="size-5" />
        {pending ? "Connecting…" : "Sign in with Google"}
      </Button>
      <output className="block text-sm text-destructive">
        {error}
      </output>
    </div>
  );
}

export default function Login({
  google = false,
  googleFailed = false,
  setupAvailable = false,
}: {
  google?: boolean;
  googleFailed?: boolean;
  setupAvailable?: boolean;
}) {
  return (
    <Card className="w-full max-w-md gap-6 rounded-3xl border-[#e7cdbd] dark:border-border bg-[#fffdf9] dark:bg-card shadow-[0_1.25rem_4rem_#6a38251a]">
      <CardHeader className="gap-2">
        <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-900">
          <LockKeyhole aria-hidden="true" size={22} />
        </div>
        <CardTitle>
          <h1 className="text-3xl font-bold tracking-tight text-[#34251f] dark:text-foreground">
            Dashboard login
          </h1>
        </CardTitle>
        <CardDescription className="text-[#60483e] dark:text-muted-foreground">
          Sign in with your owner account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {google ? (
          <GoogleLogin failed={googleFailed} />
        ) : (
          <OwnerLogin setupAvailable={setupAvailable} />
        )}
        <div className="mt-5 border-t border-[#eddbcf] dark:border-border pt-4">
          <Button asChild variant="link" className="h-auto px-0 py-1">
            <PublicLink href="/">
              <ArrowLeft aria-hidden="true" />
              Back to the site
            </PublicLink>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
