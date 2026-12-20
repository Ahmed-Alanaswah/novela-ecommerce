import * as React from "react";
import { cn } from "@lib/utils";

export const inputClasses =
  "h-11 w-full min-w-0 rounded-md border border-input bg-surface px-3.5 text-base text-foreground shadow-none transition-colors placeholder:text-muted-foreground/80 hover:border-foreground/60 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:outline-destructive sm:text-sm";

export const Input = React.forwardRef<HTMLInputElement, React.ComponentPropsWithoutRef<"input">>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} data-slot="input" type={type} className={cn(inputClasses, className)} {...props} />
  )
);
Input.displayName = "Input";

/** Native <select>: fully accessible and RTL-aware without extra JavaScript. */
export const NativeSelect = React.forwardRef<HTMLSelectElement, React.ComponentPropsWithoutRef<"select">>(
  ({ className, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      data-slot="select"
      className={cn(inputClasses, "cursor-pointer appearance-none pe-9", className)}
      {...props}
    >
      {children}
    </select>
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
    >
      <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  </div>
  )
);
NativeSelect.displayName = "NativeSelect";
