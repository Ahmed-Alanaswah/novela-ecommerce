import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import Wordmark from "@components/brand/Wordmark";
import DemoResetDialog from "./DemoResetDialog";

const footerLink = "text-sm text-muted-foreground transition-colors hover:text-foreground";

const SiteFooter = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t bg-surface">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid max-w-sm content-start gap-4">
          <Wordmark />
          <p className="text-sm text-muted-foreground">{t("footer.about")}</p>
        </div>
        <nav aria-labelledby="footer-shop">
          <h2 id="footer-shop" className="text-eyebrow mb-4 font-sans text-muted-foreground">
            {t("footer.shop")}
          </h2>
          <ul className="grid gap-2.5">
            <li><Link className={footerLink} to="/shop">{t("shop.allProducts")}</Link></li>
            <li><Link className={footerLink} to="/shop?new=1">{t("nav.newIn")}</Link></li>
            <li><Link className={footerLink} to="/categories">{t("nav.categories")}</Link></li>
            <li><Link className={footerLink} to="/cart">{t("nav.cart")}</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-demo">
          <h2 id="footer-demo" className="text-eyebrow mb-4 font-sans text-muted-foreground">
            {t("footer.help")}
          </h2>
          <ul className="grid gap-2.5">
            <li><Link className={footerLink} to="/about">{t("footer.howItWorks")}</Link></li>
            <li><Link className={footerLink} to="/login">{t("demo.tryAccount")}</Link></li>
            <li>
              <DemoResetDialog triggerProps={{ className: "text-sm font-normal text-muted-foreground no-underline hover:text-foreground [&_svg]:size-3.5" }} />
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted-foreground md:flex-row md:justify-between">
          <p>{t("footer.disclaimer")}</p>
          <p className="shrink-0">{t("footer.copyright", { year })}</p>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
