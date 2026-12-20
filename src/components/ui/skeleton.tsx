import * as React from "react";
import { cn } from "@lib/utils";

export const Skeleton = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    data-slot="skeleton"
    aria-hidden="true"
    className={cn("animate-pulse rounded-md bg-surface-muted", className)}
    {...props}
  />
);
