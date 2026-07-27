import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  HeartPulse, LayoutDashboard, Users, Hospital, History, User, Settings,
  LogOut, Menu, X, Sun, Moon, Shield, Home,
} from '../common/Icons';
import { cn } from '../../utils/cn';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/dashboard/contacts', label: 'Emergency Contacts', icon: Users },
  { to: '/dashboard/hospitals', label: 'Nearby Hospitals', icon: Hospital },
  { to: '/dashboard/history', label: 'Alert History', icon: History },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

/** Authenticated app shell with responsive sidebar. */
export default function DashboardLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <>
      <Link to="/" className="mb-8 flex items-center gap-2 px-2">
        <span className="grid size-9 place-items-center rounded-xl bg-primary-600 text-white">
          <HeartPulse className="size-5" />
        </span>
        <span className="font-display text-lg font-bold">
          Emergency<span className="text-primary-600">Connect</span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-primary-600 text-white shadow-soft'
                  : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
              )
            }
          >
            <Icon className="size-[18px]" />
            {label}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/admin"
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
              )
            }
          >
            <Shield className="size-[18px]" />
            Admin Panel
          </NavLink>
        )}
      </nav>

      <div className="mt-auto space-y-1 border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800">
          <Home className="size-[18px]" /> Back to Home
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20"
        >
          <LogOut className="size-[18px]" /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-zinc-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white p-5 dark:bg-zinc-900 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-100 bg-white/80 px-5 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/80 sm:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 lg:hidden" aria-label="Open menu">
            <Menu />
          </button>
          <div className="hidden text-sm text-zinc-500 lg:block">
            Welcome back, <span className="font-semibold text-zinc-800 dark:text-zinc-100">{user?.name?.split(' ')[0]}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggle} aria-label="Toggle dark mode" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            <Link to="/dashboard/profile" className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </Link>
          </div>
        </header>
        <main className="flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
