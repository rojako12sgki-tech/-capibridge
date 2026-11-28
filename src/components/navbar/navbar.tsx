"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

interface User {
  id: string;
  name?: string;
  email: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (!res.ok) return null;
        const data = await res.json() as any;
        return data?.user || data;
      })
      .then((userData) => {
        if (userData && userData.email) {
          setUser(userData);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed with redirection
    }
    setUser(null);
    window.location.href = "/login";
  };

  const isAuthPage = pathname?.startsWith("/login") || pathname?.startsWith("/signup");
  if (isAuthPage) return null;

  const appLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/webhooks", label: "Webhooks" },
    { href: "/monitoring", label: "Monitoring" },
    { href: "/contract-watch", label: "Contract Watch" },
    { href: "/activity", label: "Activity" }
  ];

  const publicLinks = [
    { href: "/pricing", label: "Pricing" },
    { href: "/docs", label: "Docs" },
    { href: "/contact", label: "Contact" }
  ];

  const isInsideApp = Boolean(user) || pathname?.startsWith("/dashboard") || pathname?.startsWith("/webhooks") || pathname?.startsWith("/monitoring") || pathname?.startsWith("/settings");

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 font-bold text-white shadow-md shadow-blue-500/20">
              ⚡
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Capibridge</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {(isInsideApp ? appLinks : publicLinks).map((link) => (
              <Link key={link.href} href={link.href}>
                <span
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                  }`}
                >
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          ) : user ? (
            <div className="relative flex items-center gap-3">
              <Link href="/settings">
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-slate-300 hover:text-white">
                  ⚙️ Settings
                </Button>
              </Link>

              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 p-1 pr-3 text-sm text-slate-300 hover:border-slate-600 focus:outline-none"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white uppercase">
                    {(user.name || user.email || "U").charAt(0)}
                  </div>
                  <span className="max-w-[120px] truncate text-xs font-medium text-slate-200">
                    {user.name || user.email.split("@")[0]}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-slate-900 p-2 shadow-2xl z-50">
                    <div className="px-3 py-2 border-b border-slate-800 text-xs">
                      <p className="font-semibold text-white truncate">{user.name || "User"}</p>
                      <p className="text-slate-400 truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/settings"
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg"
                      >
                        Settings & Keys
                      </Link>
                      <Link
                        href="/settings/profile"
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg"
                      >
                        Profile
                      </Link>
                      <Link
                        href="/billing"
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg"
                      >
                        Billing & Usage
                      </Link>
                    </div>
                    <div className="border-t border-slate-800 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg font-medium"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm shadow-blue-500/20">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
