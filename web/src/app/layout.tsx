import type { Metadata } from "next";
import { Source_Code_Pro } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Advent of Code Solutions",
    template: "%s · Advent of Code Solutions",
  },
  description: "My solutions for Advent of Code",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sourceCodePro.variable}>
      <body className="min-h-screen antialiased">
        <Script
          src="https://umami.gerwint.live/script.js"
          data-website-id="4bc5a865-6b82-46f5-bb4e-c68eaa4d575e"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
