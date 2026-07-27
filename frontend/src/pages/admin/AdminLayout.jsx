import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Shield, LayoutDashboard, Users, Bell, LogOut, Sun, Moon, Home,
} from '../../components/common/Icons';
import { cn } from '../../utils/cn';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/alerts', label: 'Emergency Alerts', icon: Bell },
];

/** Dark-styled admin shell to visually separate it from the user app. */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-primary-600">
              <Shield className="size-5" />
            </span>
            <div>
              <div className="font-display text-sm font-bold leading-tight">Admin Panel</div>
              <div className="text-xs text-zinc-400">Emergency Connect</div>
            </div>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to} to={to} end={end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition',
                    isActive ? 'bg-primary-600 text-white' : 'text-zinc-300 hover:bg-zinc-800'
                  )
                }
              >
                <Icon className="size-4" /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggle} aria-label="Toggle dark mode" className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800">
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link to="/dashboard" className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800" aria-label="Back to app">
              <Home className="size-4" />
            </Link>
            <button
              onClick={() => { logout(); navigate('/'); }}
              className="flex items-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <LogOut className="size-4" /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
        {/* Mobile nav */}
        <nav className="flex gap-1 overflow-x-auto px-5 pb-3 md:hidden">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium',
                  isActive ? 'bg-primary-600 text-white' : 'text-zinc-300'
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
