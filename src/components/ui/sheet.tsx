import * as React from "react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@lib/utils";
import { DialogOverlay } from "./dialog";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;
export const SheetTitle = SheetPrimitive.Title;
export const SheetDescription = SheetPrimitive.Description;

/** A side panel. `side` is logical: "start" is the left in English and the right in Arabic. */
export const SheetContent = ({
  className,
  children,
  side = "start",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: "start" | "end" }) => {
  const { t } = useTranslation();
  return (
    <SheetPrimitive.Portal>
      <DialogOverlay />
      <SheetPrimitive.Content
        className={cn(
          "fixed inset-y-0 z-50 flex h-full w-[min(22rem,88vw)] flex-col gap-6 bg-background p-6 text-foreground shadow-soft data-[state=open]:animate-in data-[state=open]:duration-300 data-[state=closed]:animate-out data-[state=closed]:duration-200",
          side === "start"
            ? "start-0 border-e data-[state=open]:slide-in-from-start data-[state=closed]:slide-out-to-start"
            : "end-0 border-s data-[state=open]:slide-in-from-end data-[state=closed]:slide-out-to-end",
          className
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="absolute end-4 top-5 rounded-full p-2 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground">
          <X className="size-5" aria-hidden="true" />
          <span className="sr-only">{t("common.close")}</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
};
