import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CapiBridge | Unified Webhook Gateway & Meta CAPI Relay',
  description: 'Enterprise server-side gateway for guaranteed webhook delivery, full-jitter retries, and high-throughput Meta Conversions API ingestion.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <script src="https://cdn.tailwindcss.com"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              tailwind.config = {
                darkMode: 'class',
                theme: {
                  extend: {
                    fontFamily: {
                      sans: ['Inter', 'sans-serif'],
                      mono: ['"JetBrains Mono"', 'monospace']
                    }
                  }
                }
              }
            `,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              body {
                background-color: #070709 !important;
                color: #f4f4f5 !important;
                margin: 0;
                font-family: 'Inter', sans-serif;
              }
            `,
          }}
        />
      </head>
      <body className="bg-[#070709] text-zinc-100 antialiased selection:bg-blue-600/30 selection:text-blue-200 min-h-screen">
        {children}
      </body>
    </html>
  );
}
