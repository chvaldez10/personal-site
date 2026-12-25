import { ThemeProvider } from "next-themes";
import type { Metadata } from "next";
import "@/styles/globals.css";
import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import ConvexClientProvider from "@/components/providers/ConvexClientProvider";

const siteDescription =
  "Christian Valdez's side projects, AI experiments, and a few things that still need testing.";

export const metadata: Metadata = {
  metadataBase: new URL("https://chvaldez10.vercel.app"),
  title: "Christian Valdez",
  description: siteDescription,
  openGraph: {
    title: "Christian Valdez",
    description: siteDescription,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          enableColorScheme={false}
          disableTransitionOnChange
        >
          <ConvexAuthNextjsServerProvider shouldHandleCode={false}>
            <ConvexClientProvider>{children}</ConvexClientProvider>
          </ConvexAuthNextjsServerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
