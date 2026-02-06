import "~/shared/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";

import { TRPCReactProvider } from "~/shared/api/trpc-client/react";
import { ThemeScript } from "~/shared/ui/components/ThemeScript";
import { SideNav } from "~/shared/ui/components/SideNav";

export const metadata: Metadata = {
  title: "Invoice App - Veo Technologies",
  description: "Invoice management application for Veo Technologies accounting department",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body>
        <ThemeScript />
        <TRPCReactProvider>
          <div className="flex min-h-screen">
            <SideNav />
            <main className="min-h-screen flex-1 pl-[72px] sm:pl-[80px] md:pl-[103px]">
              {children}
            </main>
          </div>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
