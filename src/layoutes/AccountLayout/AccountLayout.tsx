import { Suspense } from "react";
import { NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { Heart, Package, User } from "lucide-react";
import { useAppSelector } from "@store/hooks";
import { PageFallback } from "@components/feedback";
import { cn } from "@lib/utils";

const links = [
  { to: "/account", key: "nav.profile", icon: User, end: true },
  { to: "/account/orders", key: "nav.orders", icon: Package, end: false },
  { to: "/wishlist", key: "nav.wishlist", icon: Heart, end: false },
] as const;

const AccountLayout = () => {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  return (
    <div className="container-page grid gap-10 py-10 md:grid-cols-[13rem_1fr] md:py-16 lg:gap-16">
      <aside className="grid content-start gap-6">
        <div>
          <p className="text-eyebrow text-muted-foreground">{t("account.title")}</p>
          {user && (
            <p className="mt-2 font-display text-title">
              {t("account.greeting", { name: user.firstName })}
            </p>
          )}
        </div>
        <nav aria-label={t("account.title")}>
          <ul className="flex gap-1 overflow-x-auto md:grid">
            {links.map(({ to, key, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground",
                      isActive && "bg-surface-muted text-foreground"
                    )
                  }
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {t(key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
};

export default AccountLayout;
