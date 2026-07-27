import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AuroraBackground from '../components/ui/AuroraBackground';
import { Home, HeartPulse } from '../components/common/Icons';

export default function NotFoundPage() {
  return (
    <AuroraBackground className="min-h-screen">
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-primary-600 text-white shadow-card">
            <HeartPulse className="size-8" />
          </span>
          <h1 className="font-display text-7xl font-extrabold text-primary-600 sm:text-8xl">404</h1>
          <h2 className="mt-4 font-display text-2xl font-bold">Page not found</h2>
          <p className="mx-auto mt-3 max-w-md text-zinc-500">
            The page you're looking for doesn't exist or has been moved.
            Don't worry — this isn't an emergency. 😉
          </p>
          <Link to="/" className="btn-primary mt-8 inline-flex">
            <Home className="size-4" /> Back to home
          </Link>
        </motion.div>
      </div>
    </AuroraBackground>
  );
}
