import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import StickyBusinessSwitcher from "@/components/layout/StickyBusinessSwitcher";
import ScrollToTop from "@/components/layout/ScrollToTop";
import RouteFallback from "@/components/ui/RouteFallback";
import Atmosphere from "@/components/fx/Atmosphere";
import IntroCurtain from "@/components/fx/IntroCurtain";
import PageTransition from "@/components/fx/PageTransition";

/**
 * The public website shell. Atmosphere adds the site-wide grain and reading
 * progress; the curtain is a once-per-session opening, never a gate.
 */
export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <IntroCurtain />
      <Atmosphere />
      <PageTransition />
      <ScrollToTop />
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <StickyBusinessSwitcher />
    </div>
  );
}
