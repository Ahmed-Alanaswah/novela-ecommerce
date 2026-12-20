import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Heart, LogOut, Package, User } from "lucide-react";
import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import actAuthLogout from "@store/auth/act/actAuthLogout";

const AccountMenu = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return (
      <Button asChild variant="ghost" size="sm" className="hidden px-3 sm:inline-flex">
        <Link to="/login">
          <User aria-hidden="true" />
          {t("nav.login")}
        </Link>
      </Button>
    );
  }

  const name = `${user.firstName} ${user.lastName}`;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* The visible initials are part of the accessible name (WCAG 2.5.3, label in name). */}
        <Button variant="ghost" size="icon">
          <span className="sr-only">{t("nav.accountMenu", { name })} </span>
          <span
            className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {user.firstName.charAt(0)}
            {user.lastName.charAt(0)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="grid gap-0.5">
          <span className="text-sm text-foreground">{name}</span>
          <span className="font-normal">{t("common.demo")}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/account">
            <User aria-hidden="true" />
            {t("nav.profile")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/account/orders">
            <Package aria-hidden="true" />
            {t("nav.orders")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/wishlist">
            <Heart aria-hidden="true" />
            {t("nav.wishlist")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => dispatch(actAuthLogout())}>
          <LogOut aria-hidden="true" />
          {t("nav.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AccountMenu;
