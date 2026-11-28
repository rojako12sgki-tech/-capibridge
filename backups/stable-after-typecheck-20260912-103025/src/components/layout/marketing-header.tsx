import Link from "next/link";

export function MarketingHeader() {
  return (
    <header className="border-b border-slate-800">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link className="text-lg font-bold text-white" href="/">
          Capibridge
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link className="text-slate-300 hover:text-white" href="/pricing">
            Pricing
          </Link>
          <Link className="text-slate-300 hover:text-white" href="/help">
            Help
          </Link>
          <Link className="text-slate-300 hover:text-white" href="/login">
            Sign in
          </Link>
          <Link
            className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-500"
            href="/signup"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}
