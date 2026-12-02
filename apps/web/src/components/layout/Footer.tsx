import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, BookOpen, Instagram, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { navLinks } from "@/config/site";
import { useBusinessSettings, useWhatsApp, whatsappMessages } from "@/providers/SettingsProvider";
import Logo from "@/components/ui/Logo";
import Monogram from "@/components/ui/Monogram";

export default function Footer() {
  const year = new Date().getFullYear();
  const settings = useBusinessSettings();
  const whatsapp = useWhatsApp();
  const whatsappHref = whatsapp(whatsappMessages.general);

  return (
    <footer className="relative overflow-hidden border-t border-ivory/10 bg-forest text-ivory">
      <div className="container-site relative grid gap-12 py-16 sm:py-20 lg:grid-cols-12">
        {/* Brand */}
        <div className="lg:col-span-4">
          <Logo variant="light" className="h-16 w-auto" />
          <div className="mt-6 flex items-center gap-3">
            <Monogram className="h-5 w-5 shrink-0 text-gold-soft/80" />
            <p className="eyebrow-light">{settings.brand.tagline}</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/60">
            Event decoration, banquet and catering in Mulund West, Mumbai - two
            crafts, one promise: celebrations crafted with meaning.
          </p>
          <a
            href="/bandhan-lookbook.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-soft transition-colors hover:text-ivory"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            View the lookbook
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <div className="mt-6 flex items-center gap-3">
            <a
              href={settings.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bandhan Events on Instagram (opens in new tab)"
              className="border border-ivory/20 p-2.5 text-ivory transition hover:border-gold-soft hover:text-gold-soft"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Bandhan Events on WhatsApp (opens in new tab)"
                className="border border-ivory/20 p-2.5 text-ivory transition hover:border-gold-soft hover:text-gold-soft"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Footer" className="lg:col-span-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-label text-gold-soft">
            Explore
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:max-w-xs">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="link-underline text-sm text-ivory/75 transition hover:text-ivory"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div className="lg:col-span-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-label text-gold-soft">
            Visit Us
          </p>
          <address className="mt-5 flex gap-3 not-italic text-sm leading-relaxed text-ivory/75">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
            <span>
              {settings.brand.name}
              <br />
              {settings.address.street},<br />
              {settings.address.locality},<br />
              {settings.address.area},<br />
              {settings.address.city} - {settings.address.postalCode}
            </span>
          </address>
          <ul className="mt-5 space-y-2.5 text-sm text-ivory/75">
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              {settings.phoneHref ? (
                <a href={settings.phoneHref} className="link-underline transition hover:text-ivory">
                  {settings.contact.phoneDisplay}
                </a>
              ) : (
                <span>{settings.contact.phoneDisplay}</span>
              )}
            </li>
            {whatsappHref && (
              <li className="flex items-center gap-3">
                <MessageCircle className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline transition hover:text-ivory"
                >
                  WhatsApp Us
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="relative border-t border-ivory/10">
        <div className="container-site flex flex-col items-center justify-between gap-4 py-5 text-[12px] text-ivory/50 sm:flex-row">
          <p>
            &copy; {year} {settings.brand.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href={settings.mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition hover:text-gold-soft"
              aria-label="Read Bandhan Events reviews on Google (opens in new tab)"
            >
              <Star className="h-3 w-3 fill-gold-soft text-gold-soft" aria-hidden="true" />
              5.0 on Google
            </a>
            <p className="hidden sm:block">{settings.formattedAddress}</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1.5 uppercase tracking-[0.18em] transition hover:text-gold-soft"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <Link to="/admin/login" className="link-underline transition hover:text-ivory">
              Login as admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
