import { Database, FolderKanban, LayoutDashboard, LogOut, ScrollText } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

const navItems = [
  { to: '/home', label: 'Home', icon: LayoutDashboard },
  { to: '/assets', label: 'Assets', icon: FolderKanban },
  { to: '/catalog', label: 'Catalog', icon: Database },
  { to: '/audit', label: 'Audit', icon: ScrollText },
];

export function AppShell() {
  const { username, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#1b324f,_#0d1a2f_42%,_#090f1c)] text-slate-100">
      <header className="h-16 border-b border-slate-700/50 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/20 ring-1 ring-cyan-300/50">
              <span className="font-bold tracking-wider text-cyan-200">DS</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-wide">Data Space OS</h1>
              <p className="text-xs text-slate-400">Connector Orchestration Control Plane</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200 sm:block">
              {username || 'authenticated user'}
            </span>
            <button
              onClick={() => void logout()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-1.5 text-sm hover:border-cyan-300 hover:text-cyan-200"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:px-8">
        <aside className="rounded-2xl border border-slate-700/60 bg-slate-900/70 p-3">
          <nav className="space-y-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition',
                    isActive
                      ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-300/40'
                      : 'text-slate-300 hover:bg-slate-800/90 hover:text-white',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="rounded-2xl border border-slate-700/60 bg-slate-900/70 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
