import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CapiBridge | Enterprise Webhook Gateway & Relay Infrastructure",
  description: "Eliminate silent webhook failures with guaranteed zero-loss delivery, automated HMAC verification, and mathematical full-jitter retries.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "CapiBridge - Developer-Grade Webhook Reliability",
    description: "The enterprise gateway engineered to prevent lost webhooks and out-of-order deliveries.",
    siteName: "CapiBridge",
    type: "website",
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
