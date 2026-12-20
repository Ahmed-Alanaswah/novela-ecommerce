import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@store/hooks";

/** A permanent, plain-language notice that this is a portfolio demo. */
const DemoBanner = () => {
  const { t } = useTranslation();
  const signedIn = useAppSelector((state) => Boolean(state.auth.accessToken));
  return (
    // A labelled region, so the notice sits in a landmark like the rest of the page.
    <section aria-label={t("demo.bannerLabel")} className="bg-foreground text-background">
      <p className="container-page flex min-h-9 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-1.5 text-center text-xs font-medium">
        <span>{t("demo.banner")}</span>
        {!signedIn && (
          <Link to="/login" className="font-bold underline underline-offset-4 hover:no-underline">
            {t("demo.tryAccount")}
          </Link>
        )}
      </p>
    </section>
  );
};

export default DemoBanner;
