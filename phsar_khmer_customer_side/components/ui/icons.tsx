/**
 * Hand-authored 24x24 icon set.
 *
 * Inline SVG rather than an icon package: the whole point of this build is a
 * zero-network static bundle, and the set needed is small. Icons inherit
 * `currentColor` and are decorative by default (`aria-hidden`), so the
 * surrounding control must supply the accessible name.
 */
import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & {
  /** Stroke weight for outline icons. */
  strokeWidth?: number;
};

function Outline({
  children,
  strokeWidth = 1.8,
  ...rest
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

function Solid({ children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M16.5 16.5 21 21" />
  </Outline>
);

export const CartIcon = (p: IconProps) => (
  <Outline {...p}>
    {/* A trolley rather than a bag: at 24px a bag with an inset handle arc
        reads as a waste bin. */}
    <path d="M2.75 4.5h1.9l2.3 9.9a2 2 0 0 0 1.95 1.55h8.3a2 2 0 0 0 1.95-1.55L20.8 8.2H5.6" />
    <circle cx="9.8" cy="19.6" r="1.5" />
    <circle cx="17.4" cy="19.6" r="1.5" />
  </Outline>
);

export const HeartIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 20s-7.5-4.7-7.5-10A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 7.5 2.8c0 5.3-7.5 10-7.5 10Z" />
  </Outline>
);

export const UserIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
  </Outline>
);

export const HomeIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 11 12 4l8 7" />
    <path d="M6.5 10v9.5h11V10" />
    <path d="M10 19.5V15h4v4.5" />
  </Outline>
);

export const GridIcon = (p: IconProps) => (
  <Outline {...p}>
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </Outline>
);

export const MenuIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h16" />
  </Outline>
);

export const CloseIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M6 6l12 12" />
    <path d="M18 6 6 18" />
  </Outline>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m6 9.5 6 6 6-6" />
  </Outline>
);

export const ChevronUpIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m6 14.5 6-6 6 6" />
  </Outline>
);

export const ChevronLeftIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m14.5 6-6 6 6 6" />
  </Outline>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m9.5 6 6 6-6 6" />
  </Outline>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </Outline>
);

export const StarIcon = (p: IconProps) => (
  <Solid {...p}>
    <path d="M12 3.5l2.6 5.3 5.9.86-4.25 4.14 1 5.86L12 16.9l-5.25 2.76 1-5.86L3.5 9.66l5.9-.86L12 3.5Z" />
  </Solid>
);

export const PlusIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </Outline>
);

export const MinusIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M5 12h14" />
  </Outline>
);

export const TrashIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4.5 7h15" />
    <path d="M9.5 7V5h5v2" />
    <path d="m6.5 7 .9 12.1A2 2 0 0 0 9.4 21h5.2a2 2 0 0 0 2-1.9L17.5 7" />
    <path d="M10.5 11v6M13.5 11v6" />
  </Outline>
);

export const CheckIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Outline>
);

export const FilterIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
    <circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="2.2" fill="currentColor" stroke="none" />
    <circle cx="8" cy="17" r="2.2" fill="currentColor" stroke="none" />
  </Outline>
);

export const SortIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M7 4v16" />
    <path d="m3.5 7.5 3.5-3.5 3.5 3.5" />
    <path d="M17 20V4" />
    <path d="m13.5 16.5 3.5 3.5 3.5-3.5" />
  </Outline>
);

export const PhoneIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M7 3.5h3l1.5 4-2 1.5a10.5 10.5 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 5 5.7 2 2 0 0 1 7 3.5Z" />
  </Outline>
);

export const TruckIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M3 7h10v9H3z" />
    <path d="M13 10h4l3 3v3h-7z" />
    <circle cx="7" cy="18.5" r="1.8" />
    <circle cx="16.5" cy="18.5" r="1.8" />
  </Outline>
);

export const MapPinIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15 12 21 12 21Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Outline>
);

export const CreditCardIcon = (p: IconProps) => (
  <Outline {...p}>
    <rect x="3" y="6" width="18" height="12" rx="2.5" />
    <path d="M3 10.5h18" />
  </Outline>
);

export const PackageIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 3.5 20 7v10l-8 3.5L4 17V7l8-3.5Z" />
    <path d="M4 7l8 3.5L20 7" />
    <path d="M12 10.5V20" />
  </Outline>
);

export const BanknoteIcon = (p: IconProps) => (
  <Outline {...p}>
    <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
    <circle cx="12" cy="12" r="2.8" />
    <path d="M6.5 9.5h.01M17.5 14.5h.01" />
  </Outline>
);

export const TagIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12.5 3.5H20v7.5l-8.5 8.5a2 2 0 0 1-2.8 0L4 14.3a2 2 0 0 1 0-2.8l8.5-8Z" />
    <circle cx="16.5" cy="7.5" r="1.4" fill="currentColor" stroke="none" />
  </Outline>
);

export const StoreIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 9.5V20h16V9.5" />
    <path d="M3 9.5 5 4h14l2 5.5Z" />
    <path d="M10 20v-5.5h4V20" />
  </Outline>
);

export const LeafIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M20 4c0 9-5.5 14-12 14H5c0-8 6-12 15-14Z" />
    <path d="M5 20c2-6 6-9 11-11" />
  </Outline>
);

export const ClockIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 1.5" />
  </Outline>
);

export const ChatIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 5h16v12H8l-4 4V5Z" />
  </Outline>
);

export const MoreIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="6" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="18" r="1.5" fill="currentColor" stroke="none" />
  </Outline>
);

export const CrosshairIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
  </Outline>
);

export const ShieldCheckIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 3s7 3 7 8c0 5-4.5 8.5-7 9.8-2.5-1.3-7-4.8-7-9.8 0-5 7-8 7-8Z" />
    <path d="m9 11.5 2 2 4-4" />
  </Outline>
);

export const AwardIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="8.5" r="5.5" />
    <path d="m8 13.5-2.5 7.5L12 18l6.5 3-2.5-7.5" />
  </Outline>
);

export const UsersIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Outline>
);

export const SparklesIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m12 3 1.9 4.8L18.7 9.7l-4.8 1.9L12 16.4l-1.9-4.8-4.8-1.9 4.8-1.9L12 3Z" />
    <path d="M5 3v4M3 5h4M19 17v4M17 19h4" />
  </Outline>
);

export const SendIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m22 2-11 11" />
    <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
  </Outline>
);

