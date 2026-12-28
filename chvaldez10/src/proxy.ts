import {
  convexAuthNextjsMiddleware,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import {
  NextResponse,
  type NextRequest,
  type NextFetchEvent,
} from "next/server";
import { api } from "../convex/_generated/api";

function isDashboard(path: string) {
  return path === "/dashboard" || path.startsWith("/dashboard/");
}

function protectedRoute(path: string) {
  return isDashboard(path) || path === "/admin" || path.startsWith("/admin/");
}
const authenticate = convexAuthNextjsMiddleware(
  async (request, { convexAuth }) => {
    if (!protectedRoute(request.nextUrl.pathname)) return;
    const token = await convexAuth.getToken();
    if (!token) return nextjsMiddlewareRedirect(request, "/login");
    const owner = await fetchQuery(api.admin.current, {}, { token }).catch(
      (error: unknown) => {
        if (isDashboard(request.nextUrl.pathname)) return undefined;
        throw error;
      },
    );
    if (owner === undefined) {
      return NextResponse.rewrite(new URL("/dashboard-unavailable", request.url), {
        headers: { "Cache-Control": "private, no-store" },
      });
    }
    if (!owner) return nextjsMiddlewareRedirect(request, "/login");
  },
  {
    cookieConfig: { maxAge: 30 * 24 * 60 * 60 },
    shouldHandleCode: (request) =>
      request.nextUrl.pathname === "/login" &&
      request.nextUrl.searchParams.get("google") === "1",
  },
);
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  try {
    return await authenticate(request, event);
  } catch {
    if (protectedRoute(request.nextUrl.pathname))
      return NextResponse.redirect(new URL("/login", request.url));
    if (request.nextUrl.pathname.startsWith("/api/auth"))
      return NextResponse.json(
        { error: "Authentication is temporarily unavailable." },
        { status: 503 },
      );
    return NextResponse.next();
  }
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf|woff|woff2)$).*)",
  ],
};
