import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * AuroraBackground — ported from Inspira UI's Aurora Background
 * (https://github.com/unovue/inspira-ui). Soft animated gradient wash
 * used behind hero sections.
 */
export default function AuroraBackground({ className, children, showRadialGradient = true }) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center bg-zinc-50 text-zinc-900 transition-bg dark:bg-zinc-950 dark:text-zinc-100',
        className
      )}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          style={{
            '--aurora':
              'repeating-linear-gradient(100deg,#dc2626_10%,#f87171_15%,#fca5a5_20%,#fecaca_25%,#ef4444_30%)',
            '--dark-gradient':
              'repeating-linear-gradient(100deg,#000_0%,#000_7%,transparent_10%,transparent_12%,#000_16%)',
            '--white-gradient':
              'repeating-linear-gradient(100deg,#fff_0%,#fff_7%,transparent_10%,transparent_12%,#fff_16%)',
          }}
          className={cn(
            'pointer-events-none absolute -inset-[10px] opacity-40 blur-[10px] invert filter will-change-transform',
            '[background-image:var(--white-gradient),var(--aurora)] [background-size:300%,_200%] [background-position:50%_50%,50%_50%]',
            'after:absolute after:inset-0 after:animate-aurora after:mix-blend-difference after:content-[""]',
            'after:[background-image:var(--white-gradient),var(--aurora)] after:[background-size:200%,_100%] after:[background-attachment:fixed]',
            'dark:invert-0 dark:[background-image:var(--dark-gradient),var(--aurora)] dark:after:[background-image:var(--dark-gradient),var(--aurora)]',
            showRadialGradient &&
              '[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,transparent_70%)]'
          )}
        />
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
