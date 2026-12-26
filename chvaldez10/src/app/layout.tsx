import SectionHashCleanup from "@/components/layout/SectionHashCleanup";
import { ThemeProvider } from "next-themes";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import "@/styles/globals.css";
import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import ConvexClientProvider from "@/components/providers/ConvexClientProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://chvaldez10.vercel.app"),
  ...pageMetadata({
    title: "Christian Valdez",
    description:
      "Christian Valdez's side projects, AI experiments, and a few things that still need testing.",
  }),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <SectionHashCleanup />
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
