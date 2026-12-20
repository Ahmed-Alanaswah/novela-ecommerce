import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CircleAlert } from "lucide-react";
import { Skeleton } from "@components/ui/skeleton";
import { Button } from "@components/ui/button";
import { cn } from "@lib/utils";
import type { TAppError } from "@types";

/** Calm placeholder while a lazy route chunk loads. */
export const PageFallback = () => {
  const { t } = useTranslation();
  return (
    <div className="container-page grid gap-6 py-16" role="status" aria-label={t("a11y.loadingContent")}>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-2/3 max-w-lg" />
      <Skeleton className="h-4 w-1/2 max-w-md" />
    </div>
  );
};

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
};

export const EmptyState = ({ icon: Icon, title, body, action, className }: EmptyStateProps) => (
  <section className={cn("grid justify-items-center gap-4 rounded-lg border border-dashed px-6 py-16 text-center", className)}>
    <span className="grid size-14 place-items-center rounded-full bg-surface-muted text-muted-foreground">
      <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
    </span>
    <h2 className="font-display text-title font-medium">{title}</h2>
    {body && <p className="max-w-sm text-sm text-muted-foreground">{body}</p>}
    {action}
  </section>
);

/** Localized error message for an API error, with an optional retry. */
export const ErrorState = ({
  error,
  onRetry,
  className,
}: {
  error: TAppError | null;
  onRetry?: () => void;
  className?: string;
}) => {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <div role="alert" className={cn("grid justify-items-center gap-4 rounded-lg border border-destructive/30 px-6 py-12 text-center", className)}>
      <CircleAlert aria-hidden="true" className="size-6 text-destructive" />
      <p className="max-w-md font-medium">{t(`errors.${error.code}`, { defaultValue: error.message })}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t("common.retry")}
        </Button>
      )}
    </div>
  );
};

/** Inline form-level error, announced immediately. */
export const FormError = ({ error }: { error: TAppError | null }) => {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-md bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {t(`errors.${error.code}`, { defaultValue: error.message })}
    </p>
  );
};

export const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t("a11y.loadingContent")} className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="grid gap-3">
          <Skeleton className="aspect-[4/5] w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
};
