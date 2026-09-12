import Link from "next/link";

export function AdminSidebar() {
  return (
    <nav className="w-56 border-r border-slate-800 bg-slate-950 p-4">
      <ul className="space-y-1 text-sm">
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/admin"
          >
            Overview
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/admin/users"
          >
            Users
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/admin/workspaces"
          >
            Workspaces
          </Link>
        </li>
        <li>
          <Link
            className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/admin/audit-logs"
          >
            Audit logs
          </Link>
        </li>
      </ul>
    </nav>
  );
}
