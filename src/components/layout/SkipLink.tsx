import { useTranslation } from "react-i18next";

const SkipLink = ({ target }: { target: string }) => {
  const { t } = useTranslation();
  return (
    <a
      href={`#${target}`}
      className="sr-only rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60]"
    >
      {t("common.skipToContent")}
    </a>
  );
};

export default SkipLink;
