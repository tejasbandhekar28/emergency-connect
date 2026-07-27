import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * RippleButton — ported from Animate UI (https://github.com/imskyleen/animate-ui).
 * Material-style click ripple rendered with framer-motion.
 */
export default function RippleButton({
  children,
  className,
  rippleClassName,
  onClick,
  scale = 10,
  transition = { duration: 0.6, ease: 'easeOut' },
  ...props
}) {
  const [ripples, setRipples] = useState([]);
  const buttonRef = useRef(null);

  const createRipple = (event) => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const ripple = {
      id: Date.now(),
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    setRipples((prev) => [...prev, ripple]);
    setTimeout(
      () => setRipples((prev) => prev.filter((r) => r.id !== ripple.id)),
      600
    );
  };

  return (
    <button
      ref={buttonRef}
      onClick={(e) => {
        createRipple(e);
        onClick?.(e);
      }}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={transition}
            className={cn(
              'pointer-events-none absolute size-5 rounded-full bg-white/50',
              rippleClassName
            )}
            style={{ top: r.y - 10, left: r.x - 10 }}
          />
        ))}
      </AnimatePresence>
    </button>
  );
}
