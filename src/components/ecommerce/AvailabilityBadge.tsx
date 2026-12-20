import { useTranslation } from "react-i18next";
import { Badge } from "@components/ui/badge";
import type { TAvailability } from "@types";

/** Shown only when it matters: low stock or out of stock. */
const AvailabilityBadge = ({ availability, always = false }: { availability: TAvailability; always?: boolean }) => {
  const { t } = useTranslation();
  if (availability === "in_stock" && !always) return null;
  const variant = availability === "out_of_stock" ? "muted" : availability === "low_stock" ? "warning" : "outline";
  return <Badge variant={variant}>{t(`product.${availability}`)}</Badge>;
};

export default AvailabilityBadge;
