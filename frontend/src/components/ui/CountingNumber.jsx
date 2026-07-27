import { useEffect, useRef } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
} from 'framer-motion';

/**
 * CountingNumber — ported from Animate UI (https://github.com/imskyleen/animate-ui).
 * Animates a number from 0 to `number` when scrolled into view.
 */
export default function CountingNumber({
  number,
  fromNumber = 0,
  duration = 1.6,
  className,
  suffix = '',
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const motionVal = useMotionValue(fromNumber);
  const spring = useSpring(motionVal, { duration: duration * 1000, bounce: 0 });

  useEffect(() => {
    if (inView) motionVal.set(number);
  }, [inView, number, motionVal]);

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = Math.round(latest).toLocaleString() + suffix;
      }
    });
    return unsub;
  }, [spring, suffix]);

  return (
    <motion.span ref={ref} className={className}>
      {fromNumber}
      {suffix}
    </motion.span>
  );
}
