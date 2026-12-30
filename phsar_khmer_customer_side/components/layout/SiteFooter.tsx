import Image from "next/image";
import Link from "next/link";
import { PhoneIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";
import { Logo } from "./Logo";

const paymentIcons = [
  { src: "/bank/aba_logo.png", label: "ABA" },
  { src: "/bank/acelida.png", label: "ACLEDA" },
  { src: "/bank/wing_bank logo.png", label: "Wing" },
  { src: "/bank/chipmong_bank.png", label: "Chip Mong" },
];

export function SiteFooter() {
  const { t } = useLocale();

  const columns = [
    {
      heading: t.footer.company,
      links: [
        { label: t.footer.links.aboutUs, href: "/about" },
        { label: t.footer.links.contact, href: "/about#contact" },
      ],
    },
    {
      heading: t.footer.help,
      links: [
        { label: t.footer.links.shipping, href: "/about" },
        { label: t.footer.links.faq, href: "/about" },
      ],
    },
  ];

  return (
    <footer className="mt-10 border-t border-line bg-surface px-4 py-7 md:mt-14 md:px-6 md:py-10 lg:px-8">
      <div className="md:grid md:grid-cols-[1.4fr_1fr] md:gap-10 lg:gap-14">
        <div>
          <Logo size="md" />
          <p className="mt-2.5 max-w-[18rem] text-xs leading-relaxed text-ink-soft md:max-w-sm md:text-sm">
            {t.footer.aboutBody}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark">
            <PhoneIcon className="size-4" />
            {t.header.phone}
          </p>
        </div>

        <div className="mt-6 md:mt-0 flex gap-10">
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
          {t.footer.payments}
        </h2>
        <ul className="mt-2 flex flex-wrap items-center gap-2">
          {paymentIcons.map((icon) => (
            <li key={icon.label}>
              <div className="flex h-8 w-12 items-center justify-center overflow-hidden rounded border border-line bg-white p-1 shadow-2xs">
                <Image
                  src={icon.src}
                  alt={icon.label}
                  width={44}
                  height={28}
                  className="size-full object-contain"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 border-t border-line pt-4 text-[0.7rem] text-ink-faint">
        {t.footer.copyright}
      </p>
    </footer>
  );
}
