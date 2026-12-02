import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { navLinks } from "@/config/site";
import { useScrollPosition } from "@/hooks/useScrollPosition";
import { cn } from "@/utils/cn";
import MobileMenu from "@/components/layout/MobileMenu";
import Logo from "@/components/ui/Logo";
import Magnetic from "@/components/ui/Magnetic";

/**
 * Sticky premium header:
 * - transparent over the hero on the homepage
 * - ivory glass with a hairline gold edge once scrolled
 * - the enquiry button is magnetic on desktop, so the page answers the hand
 */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollY = useScrollPosition();
  const location = useLocation();

  const isHome = location.pathname === "/";
  const solid = !isHome || scrollY > 24;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          solid
            ? "border-b border-gold/20 bg-ivory/90 shadow-header backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="container-site flex h-16 items-center justify-between sm:h-20">
          <Link
            to="/"
            aria-label="Bandhan Events - home"
            className="shrink-0 transition-transform duration-500 hover:scale-[1.03]"
          >
            <Logo variant={solid ? "dark" : "light"} className="h-10 w-auto sm:h-12" />
          </Link>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-5 xl:gap-6">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        "link-underline whitespace-nowrap font-sans text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                        solid
                          ? "text-forest/75 hover:text-forest"
                          : "text-ivory/80 hover:text-ivory",
                        isActive && (solid ? "!text-forest" : "!text-ivory")
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <Magnetic className="hidden sm:inline-flex">
              <Link
                to="/contact"
                className={cn(
                  "btn whitespace-nowrap px-4 py-2.5",
                  solid ? "bg-forest text-ivory hover:bg-forest-mid" : "btn-gold"
                )}
              >
                Enquire now
              </Link>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={cn(
                "p-2 transition-colors xl:hidden",
                solid ? "text-forest hover:text-gold-deep" : "text-ivory hover:text-gold-soft"
              )}
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
