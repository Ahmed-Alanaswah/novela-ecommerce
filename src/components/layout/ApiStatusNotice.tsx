import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@components/ui/button";
import { getApiStatus, subscribeApiStatus } from "@api/index";

/**
 * Explains why nothing loads when the browser blocks the mock API's Service Worker,
 * and offers a reload: the worker can only be started again by a fresh page load.
 */
const ApiStatusNotice = ({ onReload = () => window.location.reload() }: { onReload?: () => void }) => {
  const { t } = useTranslation();
  const status = useSyncExternalStore(subscribeApiStatus, getApiStatus, getApiStatus);
  if (status !== "unavailable") return null;
  return (
    <div role="alert" className="border-b border-warning/40 bg-surface">
      <div className="container-page flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-3 text-sm font-medium text-warning">
        <p className="flex items-center gap-2">
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          {t("errors.MOCK_API_UNAVAILABLE")}
        </p>
        <Button variant="outline" size="sm" onClick={onReload}>
          <RotateCw aria-hidden="true" />
          {t("common.reloadPage")}
        </Button>
      </div>
    </div>
  );
};

export default ApiStatusNotice;
