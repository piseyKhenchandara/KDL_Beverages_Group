"use client";

import { useMemo } from "react";

/* ══════════════════════════════════════════════════════════════════════════
   Mock city geometry — a stylised street grid with a park, pond, and
   buildings so the courier's route reads as "real" without any network call.
   ══════════════════════════════════════════════════════════════════════════ */

// Courier route: store ➜ customer (waypoints follow the street grid)
const ROUTE = [
  [120, 470], [120, 340], [300, 340], [300, 220],
  [480, 220], [480, 160], [660, 160],
];

const V_ROADS = [[120, 40, 560], [300, 40, 560], [480, 40, 560], [660, 160, 560]];
const H_ROADS = [[100, 40, 660], [160, 40, 760], [220, 40, 760], [340, 40, 760], [470, 40, 760]];

const XS = [40, 120, 300, 480, 660, 760];
const YS = [40, 100, 160, 220, 340, 470, 560];
const PARK = { i: 3, j: 3 };
const WATER = [{ i: 4, j: 0 }, { i: 4, j: 1 }];

function buildSegs(points: number[][]) {
  const segs: { x1: number; y1: number; x2: number; y2: number; len: number; start: number }[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    segs.push({ x1, y1, x2, y2, len, start: total });
    total += len;
  }
  return { segs, total };
}

const { segs: SEGS, total: TOTAL } = buildSegs(ROUTE);

function getPointAt(t: number) {
  const d = Math.max(0, Math.min(1, t)) * TOTAL;
  for (const s of SEGS) {
    if (d <= s.start + s.len) {
      const f = s.len ? (d - s.start) / s.len : 0;
      return {
        x: s.x1 + (s.x2 - s.x1) * f,
        y: s.y1 + (s.y2 - s.y1) * f,
        angle: (Math.atan2(s.y2 - s.y1, s.x2 - s.x1) * 180) / Math.PI,
      };
    }
  }
  const [x, y] = ROUTE[ROUTE.length - 1];
  return { x, y, angle: 0 };
}

const fullPath = "M" + ROUTE.map((p) => p.join(" ")).join(" L ");

function traveledPath(t: number) {
  const d = Math.max(0, Math.min(1, t)) * TOTAL;
  const pts = [ROUTE[0]];
  for (const s of SEGS) {
    if (d >= s.start + s.len) pts.push([s.x2, s.y2]);
    else {
      const f = s.len ? (d - s.start) / s.len : 0;
      pts.push([s.x1 + (s.x2 - s.x1) * f, s.y1 + (s.y2 - s.y1) * f]);
      break;
    }
  }
  return "M" + pts.map((p) => p.join(" ")).join(" L ");
}

/* ══════════════════════════════════════════════════════════════════════════
   Sub-components
   ══════════════════════════════════════════════════════════════════════════ */

function MapPin({ x, y, color, emoji, label, dx = 0, dy = -30, anchor = "middle" }: {
  x: number; y: number; color: string; emoji: string; label: string;
  dx?: number; dy?: number; anchor?: "middle" | "start";
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points="0,2 -6,-8 6,-8" fill={color} />
      <circle cy={-16} r={14} fill={color} stroke="#fff" strokeWidth={3} />
      <text y={-16} textAnchor="middle" dominantBaseline="central" fontSize={13}>{emoji}</text>
      <text x={dx} y={dy} textAnchor={anchor} fontSize={11} fontWeight={700}
        fill="#374151" style={{ paintOrder: "stroke" }} stroke="#fff" strokeWidth={3}>
        {label}
      </text>
    </g>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Main map
   ══════════════════════════════════════════════════════════════════════════ */

export interface DeliveryMapProps {
  progress: number;       // 0 → 1
  remainingKm: number;
  remainingMin: number;
  delivered: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function DeliveryMap({ progress, remainingKm, remainingMin, delivered, onZoomIn, onZoomOut }: DeliveryMapProps) {
  const courier = useMemo(() => getPointAt(progress), [progress]);

  const buildings = useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let i = 0; i < XS.length - 1; i++) {
      for (let j = 0; j < YS.length - 1; j++) {
        if ((i === PARK.i && j === PARK.j) || WATER.some((w) => w.i === i && w.j === j)) continue;
        if ((i * 3 + j * 5) % 11 === 4) continue;
        out.push(
          <rect key={`b${i}-${j}`} x={XS[i] + 10} y={YS[j] + 10}
            width={XS[i + 1] - XS[i] - 20} height={YS[j + 1] - YS[j] - 20}
            rx={7} fill={(i + j) % 2 ? "#E0E4DB" : "#DDE2D8"} />
        );
      }
    }
    return out;
  }, []);

  const parkX = XS[PARK.i], parkY = YS[PARK.j];
  const parkW = XS[PARK.i + 1] - parkX, parkH = YS[PARK.j + 1] - parkY;

  return (
    <div className="relative flex-1 min-h-0 overflow-hidden bg-[#E8ECE3]">
      <svg viewBox="0 0 800 600" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"
        className="block font-[inherit]">

        {/* base */}
        <rect width="800" height="600" fill="#E8ECE3" />

        {/* pond */}
        <rect x={660} y={40} width={140} height={130} rx={18} fill="#BBD7F0" />
        <text x={726} y={110} textAnchor="middle" fontSize={10} fill="#5B8DB8" fontWeight={700}>
          ～ Lake ～
        </text>

        {/* park */}
        <rect x={parkX + 6} y={parkY + 6} width={parkW - 12} height={parkH - 12} rx={12} fill="#C9E3BC" />
        {([[36, 34], [120, 50], [70, 86], [140, 96]] as const).map(([tx, ty], k) => (
          <circle key={k} cx={parkX + tx} cy={parkY + ty} r={11} fill="#9FC98F" />
        ))}
        <text x={parkX + parkW / 2} y={parkY + parkH - 18} textAnchor="middle"
          fontSize={11} fill="#6B9B5B" fontWeight={700}>Elm Park</text>

        {/* buildings */}
        {buildings}

        {/* roads */}
        {[...V_ROADS.map(([x, a, b]) => `M${x} ${a} L${x} ${b}`),
          ...H_ROADS.map(([y, a, b]) => `M${a} ${y} L${b} ${y}`)].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#D5D9CF" strokeWidth={17} fill="none" strokeLinecap="round" />
            <path d={d} stroke="#FFFFFF" strokeWidth={12} fill="none" strokeLinecap="round" />
          </g>
        ))}

        {/* route underlay */}
        <path d={fullPath} stroke="#10B981" strokeOpacity={0.14} strokeWidth={12}
          fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {/* remaining route (marching dashes) */}
        {!delivered && (
          <path d={fullPath} stroke="#8FA093" strokeWidth={3.5} fill="none"
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray="11 9"
            className="animate-[dashMove_1.2s_linear_infinite]" />
        )}

        {/* traveled route */}
        <path d={traveledPath(progress)} stroke="#10B981" strokeWidth={5}
          fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {/* destination pulse */}
        <circle cx={660} cy={160} r={14} fill="none" stroke="#6366F1" strokeWidth={2}>
          <animate attributeName="r" values="12;30" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values=".6;0" dur="1.8s" repeatCount="indefinite" />
        </circle>

        {/* markers */}
        <MapPin x={120} y={470} color="#F59E0B" emoji="🏪" label="Store" dx={22} dy={4} anchor="start" />
        <MapPin x={660} y={160} color="#6366F1" emoji="🏠" label="Home" dy={-34} />

        {/* courier */}
        <g transform={`translate(${courier.x} ${courier.y})`}>
          <ellipse cy={20} rx={13} ry={4.5} fill="rgba(0,0,0,.16)" />
          <circle r={16} fill="none" stroke="#10B981" strokeWidth={2}>
            <animate attributeName="r" values="16;30" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values=".55;0" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <g transform={`rotate(${courier.angle})`}>
            <polygon points="22,-6 32,0 22,6" fill="#10B981" />
          </g>
          <circle r={16} fill="#fff" stroke="#10B981" strokeWidth={3} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={16}>🛵</text>
          {/* distance chip */}
          <rect x={-58} y={-58} width={116} height={26} rx={13} fill="#111827" opacity={0.85} />
          <text y={-45} textAnchor="middle" dominantBaseline="central"
            fontSize={11} fontWeight={700} fill="#fff">
            {delivered ? "Arrived 🎉" : `${remainingKm} km · ${remainingMin} min`}
          </text>
        </g>
      </svg>

      {/* floating ETA chip */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2">
        <span className="inline-flex items-center gap-2 rounded-pill bg-white px-3.5 py-2 text-xs font-semibold shadow-card">
          {delivered
            ? "✅ Order delivered"
            : `🛵 Arriving in ~${remainingMin} min · ${remainingKm} km left`}
        </span>
      </div>

      {/* floating controls */}
      <div className="absolute bottom-4.5 left-4.5 flex gap-2">
        <button type="button" onClick={onZoomIn} aria-label="Zoom in"
          className="grid size-9 place-items-center rounded-xl bg-white text-sm shadow-card transition-transform hover:brightness-95 active:scale-95">
          ＋
        </button>
        <button type="button" onClick={onZoomOut} aria-label="Zoom out"
          className="grid size-9 place-items-center rounded-xl bg-white text-sm shadow-card transition-transform hover:brightness-95 active:scale-95">
          －
        </button>
      </div>
    </div>
  );
}
