import { cn } from "@lib/utils";

/**
 * NOVELA wordmark: Fraunces set in wide-tracked capitals with an emerald
 * diamond. NOVELA is a provisional portfolio brand, not a registered trademark.
 * The word is always set in Latin letters, in both languages.
 */
const Wordmark = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-2 font-display text-[1.35rem] leading-none font-medium tracking-[0.22em]",
      className
    )}
    lang="en"
    dir="ltr"
  >
    <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2 text-primary">
      <path d="M5 0l5 5-5 5-5-5z" fill="currentColor" />
    </svg>
    NOVELA
  </span>
);

export default Wordmark;
