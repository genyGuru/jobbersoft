import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MarketingHeader } from "@/components/marketing-header";
import { MarketingFooter } from "@/components/marketing-footer";
import { NavigationProgress } from "@/components/navigation-progress";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Jobbersoft",
    template: "%s | Jobbersoft",
  },
  description: "Build software. Grow careers. Hire talent with Jobbersoft.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <NavigationProgress />
        <MarketingHeader />
        {children}
        <MarketingFooter />
      </body>
    </html>
  );
}
