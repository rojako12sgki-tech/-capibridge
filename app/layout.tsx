import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CapiBridge | Webhook & Meta CAPI Gateway",
  description: "Unified Gateway for Webhooks and Server-Side Meta CAPI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#070709] text-zinc-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
