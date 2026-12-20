import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";
import { Button } from "@components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@components/ui/sheet";
import Wordmark from "@components/brand/Wordmark";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import actAuthLogout from "@store/auth/act/actAuthLogout";
import SearchForm from "./SearchForm";
import { MobilePreferences } from "./PreferenceMenus";
import { primaryNav } from "./navItems";

const linkClass =
  "block rounded-md py-2.5 font-display text-2xl text-foreground transition-colors hover:text-primary aria-[current=page]:text-primary";

const MobileNav = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("nav.openMenu")}>
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="start" className="overflow-y-auto">
        <SheetTitle asChild>
          <div>
            <Wordmark />
            <span className="sr-only">{t("nav.main")}</span>
          </div>
        </SheetTitle>
        <SheetDescription className="sr-only">{t("common.tagline")}</SheetDescription>
        <SearchForm onSubmitted={() => setOpen(false)} />
        <nav aria-label={t("nav.main")}>
          <ul className="grid">
            <li>
              <SheetClose asChild>
                <NavLink to="/" end className={linkClass}>
                  {t("nav.home")}
                </NavLink>
              </SheetClose>
            </li>
            {primaryNav.map((item) => (
              <li key={item.to}>
                <SheetClose asChild>
                  {"plain" in item ? (
                    <Link to={item.to} className={linkClass}>
                      {t(item.key)}
                    </Link>
                  ) : (
                    <NavLink to={item.to} className={linkClass}>
                      {t(item.key)}
                    </NavLink>
                  )}
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-1 border-t pt-5 text-sm font-semibold">
          {user ? (
            <>
              <SheetClose asChild>
                <Link to="/account" className="py-2 hover:text-primary">{t("nav.profile")}</Link>
              </SheetClose>
              <SheetClose asChild>
                <Link to="/account/orders" className="py-2 hover:text-primary">{t("nav.orders")}</Link>
              </SheetClose>
              <SheetClose asChild>
                <Link to="/wishlist" className="py-2 hover:text-primary">{t("nav.wishlist")}</Link>
              </SheetClose>
              <button
                type="button"
                className="cursor-pointer py-2 text-start hover:text-primary"
                onClick={() => {
                  setOpen(false);
                  dispatch(actAuthLogout());
                }}
              >
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <>
              <SheetClose asChild>
                <Link to="/login" className="py-2 hover:text-primary">{t("nav.login")}</Link>
              </SheetClose>
              <SheetClose asChild>
                <Link to="/register" className="py-2 hover:text-primary">{t("nav.register")}</Link>
              </SheetClose>
            </>
          )}
        </div>
        <div className="mt-auto border-t pt-5">
          <MobilePreferences />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
