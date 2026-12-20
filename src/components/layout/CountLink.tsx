import { NavLink } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@lib/utils";

type Props = { to: string; icon: LucideIcon; count: number; label: string; testId?: string };

/** Icon link with a count bubble. The count is part of the accessible name. */
const CountLink = ({ to, icon: Icon, count, label, testId }: Props) => (
  <NavLink
    to={to}
    aria-label={label}
    data-testid={testId}
    className={({ isActive }) =>
      cn(
        "relative inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-muted",
        isActive && "bg-surface-muted"
      )
    }
  >
    <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
    {count > 0 && (
      <span
        // Re-mounting on change replays the small "pop" so updates are noticeable.
        key={count}
        aria-hidden="true"
        className="absolute -end-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.6875rem] font-bold text-primary-foreground tabular-nums animate-in zoom-in-50 duration-300"
      >
        {count > 99 ? "99+" : count}
      </span>
    )}
  </NavLink>
);

export default CountLink;
