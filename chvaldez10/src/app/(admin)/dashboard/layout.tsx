import Link from "next/link";
import { redirect } from "next/navigation";
import { fetchQuery } from "convex/nextjs";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { Toaster } from "sonner";
import { api } from "@convex/_generated/api";
import DashboardNav from "@/components/dashboard/DashboardNav";
import DashboardSiteLink from "@/components/dashboard/DashboardSiteLink";
import SignOut from "@/components/auth/SignOut";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = await convexAuthNextjsToken();
  const owner = token
    ? await fetchQuery(api.admin.current, {}, { token })
    : null;
  if (!owner) redirect("/login");

  return (
    <div className="min-h-screen bg-brand-cream text-gray-950 lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-orange-100 bg-white px-5 py-8 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:self-start lg:overflow-y-auto [@media(max-height:36rem)]:py-4">
        <div className="shrink-0">
          <Link
            href="/dashboard"
            className="text-xl font-semibold tracking-tight"
          >
            Dashboard
          </Link>
          <p className="mt-1 truncate text-sm text-gray-600">{owner.email}</p>
          <DashboardSiteLink className="mt-6 w-full [@media(max-height:36rem)]:mt-3" />
        </div>
        <DashboardNav className="mt-8 [@media(max-height:36rem)]:mt-3" />
        <div className="shrink-0 border-t border-orange-100 pt-5 [@media(max-height:36rem)]:pt-3">
          <SignOut />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-2 border-b border-orange-100 bg-white px-4 py-3 lg:hidden">
          <DashboardSiteLink className="px-2" />
          <Link href="/dashboard" className="min-w-0 text-lg font-semibold">
            Dashboard
          </Link>
          <div className="ml-auto">
            <DashboardNav mobile />
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          {children}
        </main>
      </div>
      <Toaster
        position="top-right"
        duration={8000}
        className="[--dashboard-toast-top:calc(4rem_+_env(safe-area-inset-top))] lg:[--dashboard-toast-top:max(1rem,env(safe-area-inset-top))]"
        offset={{ top: "var(--dashboard-toast-top, 4rem)", right: 24 }}
        mobileOffset={{
          top: "var(--dashboard-toast-top, 4rem)",
          right: 16,
          left: 16,
        }}
      />
    </div>
  );
}
