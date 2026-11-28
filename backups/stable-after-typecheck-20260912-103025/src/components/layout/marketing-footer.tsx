import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-800">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} Capibridge. All rights reserved.
          </p>
          <nav className="flex items-center gap-4 text-sm">
            <Link className="text-slate-400 hover:text-slate-200" href="/privacy">
              Privacy
            </Link>
            <Link className="text-slate-400 hover:text-slate-200" href="/terms">
              Terms
            </Link>
            <Link className="text-slate-400 hover:text-slate-200" href="/help">
              Help
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
