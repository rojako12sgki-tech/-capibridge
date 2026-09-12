import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Capibridge - API Integration Infrastructure",
  description: "Build, monitor, and scale API integrations with confidence",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
            <div className="mx-auto max-w-7xl px-6">
              <div className="flex h-16 items-center justify-between">
                <a href="/" className="text-xl font-bold text-white">
                  🦫 Capibridge
                </a>
                <div className="hidden md:flex items-center gap-6">
                  <a href="/pricing" className="text-slate-400 hover:text-white transition-colors">Pricing</a>
                  <a href="/docs" className="text-slate-400 hover:text-white transition-colors">Docs</a>
                  <a href="/contact" className="text-slate-400 hover:text-white transition-colors">Contact</a>
                  <a href="/login" className="text-slate-400 hover:text-white transition-colors">Login</a>
                  <a href="/signup" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                    Get Started
                  </a>
                </div>
              </div>
            </div>
          </nav>
          {children}
          <footer className="border-t border-slate-800 py-12 mt-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="grid gap-8 md:grid-cols-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Product</h3>
                  <ul className="space-y-2 text-slate-400">
                    <li><a href="/pricing" className="hover:text-white">Pricing</a></li>
                    <li><a href="/docs" className="hover:text-white">Documentation</a></li>
                    <li><a href="/contact" className="hover:text-white">Contact</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Company</h3>
                  <ul className="space-y-2 text-slate-400">
                    <li><a href="#" className="hover:text-white">About</a></li>
                    <li><a href="#" className="hover:text-white">Blog</a></li>
                    <li><a href="#" className="hover:text-white">Careers</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Legal</h3>
                  <ul className="space-y-2 text-slate-400">
                    <li><a href="#" className="hover:text-white">Privacy</a></li>
                    <li><a href="#" className="hover:text-white">Terms</a></li>
                    <li><a href="#" className="hover:text-white">Security</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Connect</h3>
                  <ul className="space-y-2 text-slate-400">
                    <li><a href="#" className="hover:text-white">Twitter</a></li>
                    <li><a href="#" className="hover:text-white">GitHub</a></li>
                    <li><a href="#" className="hover:text-white">Discord</a></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
                <p>© 2026 Capibridge. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
