import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// basePath isn't auto-applied to metadata.icons string paths (only to
// <Link>/<Image>/router navigation), so it's prefixed explicitly here, same as
// NEXT_PUBLIC_BASE_PATH's other client-side use in lib/db/client.ts.
const BASE_PATH = process.env.E2E_NO_BASE_PATH ? "" : "/mapstack";

export const metadata: Metadata = {
  title: "Mapstack",
  description: "Open-source US map layers — pick public datasets, overlay them, and compare 512 cities.",
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: "any" },
      { url: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
      { url: `${BASE_PATH}/favicon-32.png`, type: "image/png", sizes: "32x32" },
      { url: `${BASE_PATH}/favicon-16.png`, type: "image/png", sizes: "16x16" },
    ],
    apple: `${BASE_PATH}/apple-touch-icon.png`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--ms-surface)] text-[var(--ms-ink)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--ms-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--ms-primary-ink)] focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
