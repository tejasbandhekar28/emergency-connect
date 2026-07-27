import { cn } from '../../utils/cn';

/**
 * BorderBeam — ported from Inspira UI (https://github.com/unovue/inspira-ui).
 * A beam of light that travels along the border of its parent container.
 * Parent must be `relative` with rounded corners.
 */
export default function BorderBeam({
  className,
  size = 200,
  duration = 12,
  delay = 0,
  colorFrom = '#ef4444',
  colorTo = '#f97316',
  borderWidth = 1.5,
}) {
  return (
    <div
      style={{
        '--size': size,
        '--duration': duration,
        '--delay': `-${delay}s`,
        '--color-from': colorFrom,
        '--color-to': colorTo,
        '--border-width': `${borderWidth}px`,
      }}
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] [border:calc(var(--border-width))_solid_transparent]',
        '![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)]',
        'after:absolute after:aspect-square after:w-[calc(var(--size)*1px)] after:animate-border-beam after:content-[""]',
        'after:[animation-delay:var(--delay)] after:[background:linear-gradient(to_left,var(--color-from),var(--color-to),transparent)]',
        'after:[offset-anchor:90%_50%] after:[offset-path:rect(0_auto_auto_0_round_calc(var(--size)*1px))]',
        className
      )}
    />
  );
}
