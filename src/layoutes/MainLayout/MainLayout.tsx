import { Suspense } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import SiteHeader from "@components/layout/SiteHeader";
import SiteFooter from "@components/layout/SiteFooter";
import DemoBanner from "@components/layout/DemoBanner";
import ApiStatusNotice from "@components/layout/ApiStatusNotice";
import SkipLink from "@components/layout/SkipLink";
import RouteFocus from "@components/layout/RouteFocus";
import { Toaster } from "@components/ui/sonner";
import { PageFallback } from "@components/feedback";

const MAIN_ID = "main";

const MainLayout = () => (
  <div className="flex min-h-dvh flex-col">
    <SkipLink target={MAIN_ID} />
    <DemoBanner />
    <ApiStatusNotice />
    <SiteHeader />
    <main id={MAIN_ID} tabIndex={-1} className="flex-1 outline-none">
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </main>
    <SiteFooter />
    <Toaster />
    <RouteFocus mainId={MAIN_ID} />
    <ScrollRestoration />
  </div>
);

export default MainLayout;
