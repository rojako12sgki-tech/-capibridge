import Link from "next/link";

export function AppSidebar() {
  return (
    <nav className="w-56 border-r border-slate-800 bg-slate-950 p-4">
      <ul className="space-y-1 text-sm">
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/dashboard"
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/projects"
          >
            Projects
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/webhooks"
          >
            Webhooks
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/api-monitoring"
          >
            Monitoring
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/contract-watch"
          >
            Contract watch
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/settings/profile"
          >
            Settings
          </Link>
        </li>
      </ul>
    </nav>
  );
}
