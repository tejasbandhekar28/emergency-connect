import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { HeartPulse, Menu, X, Sun, Moon } from '../common/Icons';
import { cn } from '../../utils/cn';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact Us' },
];

/** Sticky glassmorphism navbar with mobile drawer. */
export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled
          ? 'border-b border-zinc-100/70 bg-white/80 shadow-soft backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-950/80'
          : 'bg-transparent'
      )}
    >
      <nav className="section flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2" aria-label="Emergency Connect home">
          <span className="grid size-9 place-items-center rounded-xl bg-primary-600 text-white shadow-soft">
            <HeartPulse className="size-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Emergency<span className="text-primary-600">Connect</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {publicLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-4 py-2 text-sm font-medium transition hover:bg-zinc-100 dark:hover:bg-zinc-800',
                  isActive && 'text-primary-600'
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          {user ? (
            <>
              <Link to="/dashboard" className="btn-primary">Dashboard</Link>
              <button
                onClick={() => { logout(); navigate('/'); }}
                className="btn-ghost"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="rounded-lg p-2 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-zinc-100 bg-white/95 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden"
          >
            <div className="section flex flex-col gap-1 py-4">
              {publicLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="mt-2 flex items-center gap-2 px-4">
                {user ? (
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="btn-primary flex-1">
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost flex-1">
                      Login
                    </Link>
                    <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">
                      Get Started
                    </Link>
                  </>
                )}
                <button onClick={toggle} aria-label="Toggle dark mode" className="btn-ghost !px-3">
                  {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
