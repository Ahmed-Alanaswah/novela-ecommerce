export const primaryNav = [
  { to: "/shop", key: "nav.shop" },
  { to: "/categories", key: "nav.categories" },
  // A filtered view of the shop, not a separate page: rendered as a plain link
  // so it never claims aria-current alongside "Shop".
  { to: "/shop?new=1", key: "nav.newIn", plain: true },
  { to: "/about", key: "nav.about" },
] as const;
