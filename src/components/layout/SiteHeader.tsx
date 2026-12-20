import { useEffect } from "react";
import { Link, NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import { Heart, ShoppingBag } from "lucide-react";
import Wordmark from "@components/brand/Wordmark";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { actGetWishlist } from "@store/wishlist/wishlistSlice";
import { totalQuantitySelector } from "@store/cart/selectors";
import { cn } from "@lib/utils";
import SearchForm from "./SearchForm";
import { LanguageMenu, ThemeMenu } from "./PreferenceMenus";
import AccountMenu from "./AccountMenu";
import MobileNav from "./MobileNav";
import CountLink from "./CountLink";
import { primaryNav } from "./navItems";

const navLinkClass =
  "rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground";

const SiteHeader = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const cartCount = useAppSelector(totalQuantitySelector);
  const wishlistCount = useAppSelector((state) => state.wishlist.itemsId.length);

  // Only signed-in users have a wishlist; never request it without a session.
  useEffect(() => {
    if (!accessToken) return;
    const promise = dispatch(actGetWishlist("productsIds"));
    return () => promise.abort();
  }, [dispatch, accessToken]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="container-page flex h-16 items-center gap-2 lg:h-18 lg:gap-6">
        <MobileNav />
        <Link to="/" className="me-auto rounded-sm lg:me-0" aria-label={`NOVELA — ${t("nav.home")}`}>
          <Wordmark />
        </Link>
        <nav aria-label={t("nav.main")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.to}>
                {"plain" in item ? (
                  <Link to={item.to} className={navLinkClass}>
                    {t(item.key)}
                  </Link>
                ) : (
                  <NavLink to={item.to} className={({ isActive }) => cn(navLinkClass, isActive && "text-foreground")}>
                    {t(item.key)}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <SearchForm className="ms-auto hidden w-56 md:block xl:w-72" />
        <div className="flex items-center gap-0.5">
          <div className="hidden items-center gap-0.5 sm:flex">
            <LanguageMenu />
            <ThemeMenu />
          </div>
          {accessToken && (
            <CountLink
              to="/wishlist"
              icon={Heart}
              count={wishlistCount}
              label={t("nav.wishlistWithCount", { count: wishlistCount })}
              testId="header-wishlist"
            />
          )}
          <AccountMenu />
          <CountLink
            to="/cart"
            icon={ShoppingBag}
            count={cartCount}
            label={t("nav.cartWithCount", { count: cartCount })}
            testId="header-cart"
          />
        </div>
      </div>
    </header>
  );
};

export default SiteHeader;
