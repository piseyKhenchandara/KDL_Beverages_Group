"use client";

import { TruckIcon, StoreIcon, MapPinIcon, PackageIcon } from "@/components/ui/icons";
import type { DeliveryStatus } from "@/lib/data/deliveries";

/**
 * Full-bleed delivery-tracking map.
 *
 * Pure SVG illustration — no external map tiles, no network calls. The route
 * is a cubic Bézier from the store to the destination; the driver marker is
 * positioned along it by delivery status. Traveled route is solid teal,
 * remaining route is dashed muted gray.
 *
 * Palette: slate-blue surface, amber store pin, coral destination,
 * deep teal driver + traveled route.
 *
 * Everything is decorative (`aria-hidden`) — the real status lives in the
 * bottom sheet, which carries the accessible names.
 */

type DriverPosition = "store" | "departing" | "midway" | "arriving" | "arrived";

const statusToPosition: Record<DeliveryStatus, DriverPosition> = {
  pending: "store",
  picked_up: "departing",
  in_transit: "midway",
  arrived: "arriving",
  delivered: "arrived",
  cancelled: "store",
};

/** Parameter `t` (0→1) along the route Bézier for each driver position. */
const positionToT: Record<DriverPosition, number> = {
  store: 0,
  departing: 0.18,
  midway: 0.52,
  arriving: 0.85,
  arrived: 1,
};

/** Route endpoints in viewBox units (0 0 400 400). */
const STORE = { x: 75, y: 275 };
const DEST = { x: 325, y: 95 };

/** Approximate total Bézier length — used for dasharray calculations. */
const ROUTE_LENGTH = 360;

/** Color constants — deliberately NOT brand green. */
const COLORS = {
  surfaceFrom: "#e8edf2",
  surfaceTo: "#d5dde6",
  park: "#c2d8c4",
  block: "#ffffff",
  road: "#c8cdd4",
  routeTraveled: "#1a6b4a",
  routeRemaining: "#b0b8c2",
  storeFill: "#d97706",
  storeFillLight: "#fef3c7",
  destFill: "#c62828",
  destFillLight: "#fde2e2",
  driver: "#1a6b4a",
} as const;

/**
 * Cubic Bézier point at parameter t.
 * Control points bend the route into an S-curve so it reads as a real road
 * winding between blocks rather than a straight line.
 */
function bezierPoint(t: number) {
  const c1 = { x: 140, y: 150 };
  const c2 = { x: 260, y: 280 };
  const mt = 1 - t;
  return {
    x:
      mt * mt * mt * STORE.x +
      3 * mt * mt * t * c1.x +
      3 * mt * t * t * c2.x +
      t * t * t * DEST.x,
    y:
      mt * mt * mt * STORE.y +
      3 * mt * mt * t * c1.y +
      3 * mt * t * t * c2.y +
      t * t * t * DEST.y,
  };
}

/**
 * Places an icon (24×24 viewBox) centered at (cx, cy) at the given scale.
 */
function IconPin({
  icon: Icon,
  cx,
  cy,
  size = 14,
  color,
}: {
  icon: typeof TruckIcon;
  cx: number;
  cy: number;
  size?: number;
  color: string;
}) {
  const scale = size / 24;
  return (
    <g transform={`translate(${cx - size / 2}, ${cy - size / 2}) scale(${scale})`}>
      <Icon className="size-6" style={{ color }} strokeWidth={2.2} />
    </g>
  );
}

export function DeliveryMap({ status }: { status: DeliveryStatus }) {
  const position = statusToPosition[status];
  const t = positionToT[position];
  const driver = bezierPoint(t);
  const traveled = bezierPoint(Math.min(t + 0.02, 1));
  const cancelled = status === "cancelled";

  /** Angle (deg) of the route at the driver's point — tilts the truck icon. */
  const angle = Math.atan2(traveled.y - driver.y, traveled.x - driver.x) * (180 / Math.PI);

  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#e4eaf0] via-[#dbe3eb] to-[#d0dae5]">
      {/* Full-bleed responsive map graphic using `xMidYMid slice` so the map
          stretches seamlessly across all screen sizes without letterbox bars. */}
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full select-none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#253d4e" floodOpacity={0.15} />
          </filter>
          <radialGradient id="driver-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1a6b4a" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#1a6b4a" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="map-surface" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e8edf2" />
            <stop offset="100%" stopColor="#dde3ea" />
          </linearGradient>
          <style>{`
            @keyframes pulse-ring {
              0%   { r: 12; opacity: 0.45; }
              100% { r: 26; opacity: 0;   }
            }
            .pulse { animation: pulse-ring 2.4s ease-out infinite; }
            @media (prefers-reduced-motion: reduce) {
              .pulse { animation: none; }
            }
          `}</style>
        </defs>

        {/* Map surface background */}
        <rect x="0" y="0" width="400" height="400" fill="url(#map-surface)" />

        {/* Subtle dot-grid texture */}
        {Array.from({ length: 20 }).map((_, i) =>
          Array.from({ length: 20 }).map((_, j) => (
            <circle
              key={`${i}-${j}`}
              cx={10 + i * 20}
              cy={10 + j * 20}
              r="0.7"
              fill="#9aa6b5"
              opacity={0.25}
            />
          ))
        )}

        {/* --- Parks / green areas --- */}
        <rect x="20" y="20" width="100" height="90" rx="14" fill="#bdcfbf" opacity={0.5} />
        <rect x="260" y="240" width="120" height="130" rx="14" fill="#bdcfbf" opacity={0.45} />
        <circle cx="340" cy="50" r="35" fill="#bdcfbf" opacity={0.35} />
        <ellipse cx="190" cy="330" rx="55" ry="30" fill="#bdcfbf" opacity={0.3} />

        {/* --- City blocks --- */}
        <rect x="140" y="20" width="60" height="48" rx="6" fill="#ffffff" opacity={0.65} />
        <rect x="215" y="20" width="50" height="65" rx="6" fill="#ffffff" opacity={0.65} />
        <rect x="140" y="80" width="75" height="38" rx="6" fill="#ffffff" opacity={0.6} />
        <rect x="230" y="98" width="60" height="52" rx="6" fill="#ffffff" opacity={0.55} />
        <rect x="305" y="98" width="75" height="40" rx="6" fill="#ffffff" opacity={0.55} />
        <rect x="140" y="132" width="55" height="65" rx="6" fill="#ffffff" opacity={0.5} />
        <rect x="210" y="165" width="70" height="48" rx="6" fill="#ffffff" opacity={0.5} />
        <rect x="295" y="152" width="65" height="55" rx="6" fill="#ffffff" opacity={0.5} />
        <rect x="140" y="210" width="65" height="52" rx="6" fill="#ffffff" opacity={0.45} />
        <rect x="220" y="228" width="58" height="65" rx="6" fill="#ffffff" opacity={0.45} />

        {/* --- Background roads --- */}
        <path d="M0 120 H400" stroke="#bcc5d1" strokeWidth="8" fill="none" />
        <path d="M0 200 H400" stroke="#bcc5d1" strokeWidth="8" fill="none" />
        <path d="M0 300 H400" stroke="#bcc5d1" strokeWidth="8" fill="none" />
        <path d="M125 0 V400" stroke="#bcc5d1" strokeWidth="8" fill="none" />
        <path d="M285 0 V400" stroke="#bcc5d1" strokeWidth="8" fill="none" />
        <path d="M0 50 H400" stroke="#bcc5d1" strokeWidth="6" fill="none" />
        <path d="M50 0 V400" stroke="#bcc5d1" strokeWidth="6" fill="none" />

        {/* --- The route --- */}

        {/* Remaining route: dashed muted */}
        <path
          d={`M ${STORE.x} ${STORE.y} C 140 150, 260 280, ${DEST.x} ${DEST.y}`}
          fill="none"
          stroke={COLORS.routeRemaining}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="8 6"
          opacity={cancelled ? 0.2 : 0.7}
        />

        {/* Traveled portion: solid teal */}
        {!cancelled && (
          <path
            d={`M ${STORE.x} ${STORE.y} C 140 150, 260 280, ${DEST.x} ${DEST.y}`}
            fill="none"
            stroke={COLORS.routeTraveled}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${t * ROUTE_LENGTH} ${(1 - t) * ROUTE_LENGTH}`}
          />
        )}

        {/* --- Store / origin pin --- */}
        <g filter="url(#pin-shadow)">
          <circle cx={STORE.x} cy={STORE.y} r="18" fill="#ffffff" stroke={COLORS.storeFill} strokeWidth="2.5" />
          <IconPin icon={StoreIcon} cx={STORE.x} cy={STORE.y} color={COLORS.storeFill} />
        </g>
        <rect x={STORE.x - 22} y={STORE.y + 22} width="44" height="16" rx="8" fill="#ffffff" opacity={0.85} />
        <text
          x={STORE.x}
          y={STORE.y + 34}
          textAnchor="middle"
          className="text-[9px] font-bold"
          fill={COLORS.storeFill}
        >
          ហាង
        </text>

        {/* --- Destination pin --- */}
        <g filter="url(#pin-shadow)">
          <circle cx={DEST.x} cy={DEST.y} r="18" fill="#ffffff" stroke={COLORS.destFill} strokeWidth="2.5" />
          <IconPin icon={MapPinIcon} cx={DEST.x} cy={DEST.y} color={COLORS.destFill} />
        </g>
        <rect x={DEST.x - 18} y={DEST.y - 38} width="36" height="16" rx="8" fill="#ffffff" opacity={0.85} />
        <text
          x={DEST.x}
          y={DEST.y - 26}
          textAnchor="middle"
          className="text-[9px] font-bold"
          fill={COLORS.destFill}
        >
          អ្នក
        </text>

        {/* --- Driver marker --- */}
        {!cancelled && (
          <g
            transform={`translate(${driver.x}, ${driver.y}) rotate(${position === "arrived" || position === "store" ? 0 : angle})`}
            style={{ transition: "transform 1.2s cubic-bezier(0.25, 0.1, 0.25, 1)" }}
          >
            {/* Pulse ring */}
            <circle cx="0" cy="0" r="12" fill="url(#driver-glow)" className="pulse" />
            {/* Marker body */}
            <circle cx="0" cy="0" r="14" fill={COLORS.driver} stroke="#ffffff" strokeWidth="3" />
            {/* Truck icon (white) */}
            <IconPin icon={TruckIcon} cx={0} cy={0} size={12} color="#ffffff" />
          </g>
        )}

        {/* Cancelled: greyed-out package at the store */}
        {cancelled && (
          <g>
            <circle cx={STORE.x} cy={STORE.y} r="18" fill="#ffffff" stroke="#868f9c" strokeWidth="2.5" />
            <IconPin icon={PackageIcon} cx={STORE.x} cy={STORE.y} color="#868f9c" />
          </g>
        )}
      </svg>
    </div>
  );
}
