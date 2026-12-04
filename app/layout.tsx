import type { Metadata } from "next";
import Header from "@/components/Header";
import { strings } from "@/lib/strings";
import "./globals.css";

export const metadata: Metadata = {
  title: `${strings.appName} – ${strings.tagline}`,
  description: strings.metaDescription,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-dvh">
        <Header />
        <main className="mx-auto max-w-xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
