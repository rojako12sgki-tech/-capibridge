import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CapiBridge | Enterprise Webhook Gateway & Resilient Ingestion Infrastructure",
  description: "High-throughput, zero-packet-drop webhook gateway. Automated HMAC cryptographic verification, jittered exponential retries, and sub-12ms edge relay for mission-critical APIs.",
  keywords: ["Webhook Gateway", "API Ingestion", "Dead Letter Queue", "API Reliability", "Edge Relay", "Webhook Security"],
  authors: [{ name: "CapiBridge Infrastructure Team" }],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.svg", type: "image/svg+xml" }
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "CapiBridge | Fault-Tolerant Developer Webhook Infrastructure",
    description: "Eliminate silent API webhook failures with automatic signature validation and mathematical recovery circuits.",
    url: "https://capibridge.fyi",
    siteName: "CapiBridge",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="bg-[#07080b] text-zinc-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
