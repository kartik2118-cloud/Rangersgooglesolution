import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Parcel Handoff Console",
  description: "Interactive package handoff dashboard with a client-side audit ledger.",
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
          <div className="min-h-screen">
            <Navigation />
            <main className="mx-auto flex w-full max-w-7xl flex-1 px-6 py-8 lg:px-10">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
