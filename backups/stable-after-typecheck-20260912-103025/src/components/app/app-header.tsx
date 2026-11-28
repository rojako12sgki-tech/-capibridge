import Link from "next/link";
import { NotificationBell } from "../notifications/notification-bell";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
      <Link className="text-lg font-bold text-white" href="/dashboard">
        Capibridge
      </Link>

      <div className="flex items-center gap-3">
        <Link
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          href="/settings/profile"
        >
          Settings
        </Link>

        <form action="/api/auth/logout" method="POST">
          <button
            className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-500"
            type="submit"
          >
            Sign out
          </button>
        </form>

        <NotificationBell />
      </div>
    </header>
  );
}
