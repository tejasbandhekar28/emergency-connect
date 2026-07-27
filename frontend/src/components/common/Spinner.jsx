import { cn } from '../../utils/cn';

/** Simple loading spinner. */
export default function Spinner({ className, label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div
        className={cn(
          'size-8 animate-spin rounded-full border-[3px] border-primary-200 border-t-primary-600',
          className
        )}
      />
      {label && <p className="text-sm text-zinc-500">{label}</p>}
    </div>
  );
}
