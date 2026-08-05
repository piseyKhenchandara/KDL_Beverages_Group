import Image from "next/image";
import Link from "next/link";
import { PhoneIcon } from "@/components/ui/icons";
import { km } from "@/lib/i18n/km";
import { Logo } from "./Logo";

const columns = [
  {
    heading: km.footer.company,
    links: [
      { label: km.footer.links.aboutUs, href: "/" },
      { label: km.footer.links.stores, href: "/shop" },
      { label: km.footer.links.blog, href: "/" },
      { label: km.footer.links.contact, href: "/" },
    ],
  },
  {
    heading: km.footer.help,
    links: [
      { label: km.footer.links.shipping, href: "/checkout" },
      { label: km.footer.links.returns, href: "/" },
      { label: km.footer.links.faq, href: "/" },
      { label: km.footer.links.privacy, href: "/" },
    ],
  },
];

const paymentIcons = [
  { src: "/placeholders/pay-aba.svg", label: "ABA" },
  { src: "/placeholders/pay-wing.svg", label: "Wing" },
  { src: "/placeholders/pay-visa.svg", label: "Visa" },
  { src: "/placeholders/pay-mastercard.svg", label: "Mastercard" },
  { src: "/placeholders/pay-cod.svg", label: "COD" },
];

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-line bg-surface-muted px-4 py-7 md:mt-14 md:px-6 md:py-10 lg:px-8">
      <div className="md:grid md:grid-cols-[1.4fr_1fr_1fr] md:gap-10 lg:gap-14">
        <div>
          <Logo />
          <p className="mt-2.5 max-w-[18rem] text-xs leading-relaxed text-ink-soft md:max-w-sm md:text-sm">
            {km.footer.aboutBody}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark">
            <PhoneIcon className="size-4" />
            {km.header.phone}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 md:mt-0 md:contents">
          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink">
                {column.heading}
              </h2>
              <ul className="mt-2 space-y-1.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-ink-soft hover:text-brand-dark md:text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="mt-6 md:mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink">
          {km.footer.payments}
        </h2>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {paymentIcons.map((icon) => (
            <li key={icon.label}>
              <Image
                src={icon.src}
                alt={icon.label}
                width={44}
                height={28}
                className="h-7 w-auto rounded border border-line bg-surface"
              />
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 border-t border-line pt-4 text-[0.7rem] text-ink-faint">
        {km.footer.copyright}
      </p>
    </footer>
  );
}
