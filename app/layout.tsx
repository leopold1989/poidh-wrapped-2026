import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getOrigin } from "@/lib/origin";
import "./globals.css";

const display = localFont({
  src: "../assets/fonts/ArchivoBlack-Regular.ttf",
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: [
    { path: "../assets/fonts/Outfit-Regular.ttf", weight: "400" },
    { path: "../assets/fonts/Outfit-Bold.ttf", weight: "700" },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#14110f",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const origin = await getOrigin();
  return {
    metadataBase: new URL(origin),
    title: {
      default: "poidh Wrapped 2026",
      template: "%s · poidh Wrapped",
    },
    description:
      "A free 2026 year in review for any poidh wallet on Ethereum, Arbitrum, and Base. No wallet connection.",
    applicationName: "poidh Wrapped",
    openGraph: {
      title: "poidh Wrapped 2026",
      description:
        "Bounties created and funded, claims submitted and won, and the ETH put in and earned. Built for poidh bounty #1592.",
      siteName: "poidh Wrapped",
      type: "website",
      images: [
        {
          url: "/card/og",
          width: 1200,
          height: 630,
          alt: "poidh Wrapped 2026, built for poidh bounty 1592",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "poidh Wrapped 2026",
      description: "Your poidh year on Ethereum, Arbitrum, and Base. Built for bounty #1592.",
      images: ["/card/og"],
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable}`}>
        <div className="shell">
          <SiteHeader />
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
