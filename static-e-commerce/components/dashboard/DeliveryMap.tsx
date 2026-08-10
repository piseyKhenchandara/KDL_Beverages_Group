"use client";

import { TruckIcon, StoreIcon, MapPinIcon, PackageIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { DeliveryStatus } from "@/lib/data/deliveries";

/**
 * Static delivery-tracking map.
 *
 * Pure SVG illustration — no external map tiles, no network calls. The route
 * is a cubic Bézier from the store to the destination; the driver marker is
 * positioned along it by delivery status. The traveled portion of the route
 * is highlighted in brand-dark, the remainder dashed.
 *
 * Everything is decorative (`aria-hidden`) — the real status lives in the
 * ProgressStepper, which carries the accessible names.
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

/** Route endpoints in viewBox units (0 0 400 280). */
const STORE = { x: 60, y: 195 };
const DEST = { x: 340, y: 85 };

/** Approximate total Bépezier length — used for dasharray calculations. */
const ROUTE_LENGTH = 320;

/**
 * Cubic Bézier point at parameter t.
 * Control points bend the route into an S-curve so it reads as a real road
 * winding between blocks rather than a straight line.
 */
function bezierPoint(t: number) {
  const c1 = { x: 130, y: 120 };
  const c2 = { x: 270, y: 210 };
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
 * Uses a transform so the icon component renders natively inside the SVG tree.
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
      <Icon className="size-6" style={{ color }} strokeWidth={2} />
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
    <div className="relative w-full overflow-hidden rounded-card border border-line bg-gradient-to-br from-[#eef6f1] to-[#ddebe3]">
      {/* Aspect ratio container — 400 : 280 ≈ 1 : 0.7 */}
      <div className="relative w-full" style={{ paddingBottom: "70%" }}>
        <svg
          viewBox="0 0 400 280"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter id="pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#253d4e" floodOpacity={0.18} />
            </filter>
            <radialGradient id="driver-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3bb77e" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#3bb77e" stopOpacity={0} />
            </radialGradient>
            <style>{`
              @keyframes pulse-ring {
                0%   { r: 14; opacity: 0.5; }
                100% { r: 28; opacity: 0;   }
              }
              .pulse { animation: pulse-ring 2s ease-out infinite; }
              @media (prefers-reduced-motion: reduce) {
                .pulse { animation: none; }
              }
            `}</style>
          </defs>

          {/* --- Map background: decorative blocks, parks, roads --- */}

          {/* Park / green areas */}
          <rect x="20" y="20" width="90" height="70" rx="10" fill="#c4efd9" opacity={0.5} />
          <rect x="280" y="170" width="100" height="90" rx="10" fill="#c4efd9" opacity={0.5} />
          <circle cx="310" cy="40" r="28" fill="#c4efd9" opacity={0.4} />

          {/* City blocks */}
          <rect x="120" y="20" width="55" height="40" rx="4" fill="#ffffff" opacity={0.6} />
          <rect x="185" y="20" width="40" height="55" rx="4" fill="#ffffff" opacity={0.6} />
          <rect x="235" y="20" width="60" height="35" rx="4" fill="#ffffff" opacity={0.6} />
          <rect x="120" y="75" width="70" height="30" rx="4" fill="#ffffff" opacity={0.6} />
          <rect x="200" y="90" width="50" height="45" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="260" y="70" width="45" height="50" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="315" y="85" width="65" height="35" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="120" y="120" width="45" height="55" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="175" y="150" width="60" height="40" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="245" y="135" width="55" height="45" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="310" y="135" width="70" height="30" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="120" y="190" width="60" height="45" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="190" y="205" width="50" height="55" rx="4" fill="#ffffff" opacity={0.5} />
          <rect x="250" y="195" width="40" height="40" rx="4" fill="#ffffff" opacity={0.5} />

          {/* Background roads (grey) */}
          <path d="M0 105 H400" stroke="#e0e4ea" strokeWidth="6" fill="none" />
          <path d="M0 175 H400" stroke="#e0e4ea" strokeWidth="6" fill="none" />
          <path d="M150 0 V280" stroke="#e0e4ea" strokeWidth="6" fill="none" />
          <path d="M260 0 V280" stroke="#e0e4ea" strokeWidth="6" fill="none" />
          <path d="M0 240 H400" stroke="#e0e4ea" strokeWidth="5" fill="none" />

          {/* --- The route --- */}

          {/* Full route: dashed outline (remaining path) */}
          <path
            d={`M ${STORE.x} ${STORE.y} C 130 120, 270 210, ${DEST.x} ${DEST.y}`}
            fill="none"
            stroke="#c8cdD4"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="8 6"
            opacity={cancelled ? 0.3 : 0.7}
          />

          {/* Traveled portion: solid brand-dark.
              stroke-dasharray tricks the curve into drawing only its first `t`. */}
          {!cancelled && (
            <path
              d={`M ${STORE.x} ${STORE.y} C 130 120, 270 210, ${DEST.x} ${DEST.y}`}
              fill="none"
              stroke="#1e7d4d"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${t * ROUTE_LENGTH} ${(1 - t) * ROUTE_LENGTH}`}
            />
          )}

          {/* Store / origin pin */}
          <g filter="url(#pin-shadow)">
            <circle cx={STORE.x} cy={STORE.y} r="16" fill="#ffffff" stroke="#1e7d4d" strokeWidth="2.5" />
            <IconPin icon={StoreIcon} cx={STORE.x} cy={STORE.y} color="#1e7d4d" />
          </g>
          <text
            x={STORE.x}
            y={STORE.y + 32}
            textAnchor="middle"
            className="text-[10px] font-semibold"
            fill="#1e7d4d"
          >
            Store
          </text>

          {/* Destination pin */}
          <g filter="url(#pin-shadow)">
            <circle cx={DEST.x} cy={DEST.y} r="16" fill="#ffffff" stroke="#c62828" strokeWidth="2.5" />
            <IconPin icon={MapPinIcon} cx={DEST.x} cy={DEST.y} color="#c62828" />
          </g>
          <text
            x={DEST.x}
            y={DEST.y - 24}
            textAnchor="middle"
            className="text-[10px] font-semibold"
            fill="#c62828"
          >
            You
          </text>

          {/* --- Driver marker --- */}
          {!cancelled && (
            <g
              transform={`translate(${driver.x}, ${driver.y}) rotate(${position === "arrived" || position === "store" ? 0 : angle})`}
            >
              {/* Pulse ring */}
              <circle cx="0" cy="0" r="14" fill="url(#driver-glow)" className="pulse" />
              {/* Marker body */}
              <circle cx="0" cy="0" r="13" fill="#1e7d4d" stroke="#ffffff" strokeWidth="2.5" />
              {/* Truck icon (white) */}
              <IconPin icon={TruckIcon} cx={0} cy={0} size={13} color="#ffffff" />
            </g>
          )}

          {/* Cancelled: greyed-out package at the store */}
          {cancelled && (
            <g>
              <circle cx={STORE.x} cy={STORE.y} r="16" fill="#ffffff" stroke="#868f9c" strokeWidth="2.5" />
              <IconPin icon={PackageIcon} cx={STORE.x} cy={STORE.y} color="#868f9c" />
            </g>
          )}
        </svg>
      </div>

      {/* Status legend bar overlaid at the bottom */}
      <div className="flex items-center justify-between border-t border-line bg-white/80 px-4 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-full bg-brand-dark">
            <TruckIcon className="size-3.5 text-white" strokeWidth={2.2} />
          </span>
          <span className={cn("text-xs font-semibold", cancelled ? "text-ink-faint" : "text-brand-dark")}>
            {legendLabel(position)}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[0.65rem] text-ink-faint">
          <span className="flex items-center gap-1">
            <span className="size-2.5 rounded-full bg-brand-dark" />
            Store
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2.5 rounded-full bg-price" />
            You
          </span>
        </div>
      </div>
    </div>
  );
}

function legendLabel(position: DriverPosition): string {
  switch (position) {
    case "store":
      return "Preparing order";
    case "departing":
      return "Driver departing";
    case "midway":
      return "On the way";
    case "arriving":
      return "Almost there";
    case "arrived":
      return "Arrived";
  }
}
