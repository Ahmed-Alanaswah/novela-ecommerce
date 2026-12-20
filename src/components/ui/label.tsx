import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";
import { cn } from "@lib/utils";

export const Label = ({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) => (
  <LabelPrimitive.Root
    data-slot="label"
    className={cn("text-sm font-semibold text-foreground select-none", className)}
    {...props}
  />
);
