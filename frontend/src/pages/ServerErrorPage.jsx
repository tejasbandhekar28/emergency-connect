import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, AlertTriangle } from '../components/common/Icons';

export default function ServerErrorPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-center dark:bg-zinc-950">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-amber-500 text-white shadow-card">
          <AlertTriangle className="size-8" />
        </span>
        <h1 className="font-display text-7xl font-extrabold text-amber-500">500</h1>
        <h2 className="mt-4 font-display text-2xl font-bold">Something went wrong</h2>
        <p className="mx-auto mt-3 max-w-md text-zinc-500">
          Our servers hit a snag. Please try again in a moment — we're on it.
        </p>
        <Link to="/" className="btn-primary mt-8 inline-flex">
          <Home className="size-4" /> Back to home
        </Link>
      </motion.div>
    </div>
  );
}
