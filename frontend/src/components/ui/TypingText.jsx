import { useEffect, useState, useRef } from 'react';
import { useInView } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * TypingText — ported from Animate UI (https://github.com/imskyleen/animate-ui).
 * Types out text character by character, optionally cycling through phrases.
 */
export default function TypingText({
  texts = [],
  className,
  cursorClassName,
  typingSpeed = 55,
  pauseDuration = 1800,
  loop = true,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState('');
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!inView || texts.length === 0) return;
    const current = texts[index % texts.length];

    let timeout;
    if (!deleting && display.length < current.length) {
      timeout = setTimeout(
        () => setDisplay(current.slice(0, display.length + 1)),
        typingSpeed
      );
    } else if (!deleting && display.length === current.length) {
      if (loop && texts.length > 1)
        timeout = setTimeout(() => setDeleting(true), pauseDuration);
    } else if (deleting && display.length > 0) {
      timeout = setTimeout(
        () => setDisplay(current.slice(0, display.length - 1)),
        typingSpeed / 2
      );
    } else if (deleting) {
      setDeleting(false);
      setIndex((i) => i + 1);
    }
    return () => clearTimeout(timeout);
  }, [inView, display, deleting, index, texts, typingSpeed, pauseDuration, loop]);

  return (
    <span ref={ref} className={cn('inline-flex items-center', className)}>
      {display}
      <span
        className={cn(
          'ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-current',
          cursorClassName
        )}
      />
    </span>
  );
}
