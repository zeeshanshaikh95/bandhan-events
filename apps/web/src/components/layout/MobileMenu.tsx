import { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { navLinks } from "@/config/site";
import { useWhatsApp, whatsappMessages } from "@/providers/SettingsProvider";
import Logo from "@/components/ui/Logo";
import { cn } from "@/utils/cn";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/** Full-height slide-in navigation for mobile, with a pressed-seal watermark. */
export default function MobileMenu({ open, onClose }: MobileMenuProps) {
  const reduced = useReducedMotion();
  const whatsapp = useWhatsApp();
  const whatsappHref = whatsapp(whatsappMessages.general);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-wine-dark/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.nav
            aria-label="Mobile"
            className="fixed inset-y-0 right-0 z-[65] flex w-[88%] max-w-sm flex-col overflow-hidden bg-forest text-ivory"
            initial={reduced ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduced ? undefined : { x: "100%" }}
            transition={{ type: "tween", duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <span
              aria-hidden="true"
              lang="hi"
              className="pointer-events-none absolute -right-8 bottom-10 select-none font-serif text-[13rem] leading-none text-ivory/[0.04]"
            >
              बंधन
            </span>

            <div className="relative flex items-center justify-between border-b border-ivory/10 px-6 py-4">
              <Logo variant="light" className="h-11 w-auto" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="p-2 text-ivory transition-colors hover:text-gold-soft"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            <ul className="relative flex-1 overflow-y-auto px-6 py-4">
              {navLinks.map((link, index) => (
                <motion.li
                  key={link.to}
                  className="border-b border-ivory/10 last:border-0"
                  initial={reduced ? false : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: reduced ? 0 : 0.1 + index * 0.045,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <NavLink
                    to={link.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        "flex items-baseline gap-3 py-3.5 font-serif text-2xl tracking-wide transition-colors",
                        isActive ? "text-gold-soft" : "text-ivory hover:text-gold-soft"
                      )
                    }
                  >
                    <span className="font-serif text-[11px] italic text-gold/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {link.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>

            <div className="relative space-y-3 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
              <Link to="/contact" onClick={onClose} className="btn btn-gold w-full">
                Enquire now
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="btn w-full border border-ivory/40 text-ivory hover:border-gold-soft hover:text-gold-soft"
                >
                  WhatsApp us
                </a>
              )}
              <p className="pt-2 text-center font-sans text-[8px] font-semibold uppercase tracking-[0.3em] text-ivory/40">
                Mulund West &middot; Mumbai
              </p>
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
