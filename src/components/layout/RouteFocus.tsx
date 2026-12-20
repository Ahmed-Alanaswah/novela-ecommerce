import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/**
 * On client-side navigation, moves focus to the main region (so keyboard and
 * screen-reader users start at the new content) and announces the new page title.
 * The initial page load is skipped (focus stays where the browser put it). Comparing
 * against the previous pathname, rather than a "first run" flag, keeps that true when
 * StrictMode runs effects twice in development.
 */
const RouteFocus = ({ mainId }: { mainId: string }) => {
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  const live = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    document.getElementById(mainId)?.focus({ preventScroll: true });

    // Pages are lazy-loaded and set their own title once rendered, so announce when the
    // title changes; fall back to the current title if it has not changed after a second.
    const before = document.title;
    const announce = () => {
      observer.disconnect();
      window.clearTimeout(fallback);
      if (live.current) live.current.textContent = document.title;
    };
    const observer = new MutationObserver(() => {
      if (document.title !== before) announce();
    });
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    const fallback = window.setTimeout(announce, 1000);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [pathname, mainId]);

  return <p ref={live} data-testid="route-announcer" className="sr-only" aria-live="polite" aria-atomic="true" />;
};

export default RouteFocus;
