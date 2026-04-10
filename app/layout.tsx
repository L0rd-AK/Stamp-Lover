import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stamp Lover",
  description: "Create postage-style image stamps and share them with the community.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <Providers>
          <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-zinc-900">
            <div className="relative z-10 flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </div>
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
