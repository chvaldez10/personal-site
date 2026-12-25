import { Login } from "@/components/auth";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { redirect } from "next/navigation";
import { api } from "@convex/_generated/api";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ google?: string }>;
}) {
  const token = await convexAuthNextjsToken();
  if (token && (await fetchQuery(api.admin.current, {}, { token })))
    redirect("/dashboard");

  const { google, setupAvailable } = await fetchQuery(
    api.admin.loginOptions,
    {},
  );
  const googleFailed = (await searchParams).google === "1";
  return (
    <section className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_top,#ffe5cb,#fff8ed_65%)] dark:bg-none dark:bg-background px-4 pt-28 pb-12 sm:px-6">
      <Login
        google={google}
        googleFailed={googleFailed}
        setupAvailable={setupAvailable}
      />
    </section>
  );
}
