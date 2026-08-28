"use client";

import { useMemo } from "react";

const COLORS = [
  "#f43f5e", // Rose
  "#ec4899", // Pink
  "#8b5cf6", // Purple
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#06b6d4", // Cyan
  "#eab308", // Yellow
];

interface Particle {
  id: number;
  left: number;
  color: string;
  size: number;
  delay: number;
  duration: number;
  rotation: number;
  type: "rect" | "circle" | "strip";
}

export function Confetti({ count = 40 }: { count?: number }) {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.floor(Math.random() * 8) + 6,
      delay: Math.random() * 1.5,
      duration: Math.random() * 2 + 2.5,
      rotation: Math.random() * 360,
      type: (["rect", "circle", "strip"] as const)[Math.floor(Math.random() * 3)],
    }));
  }, [count]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => {
        const isCircle = p.type === "circle";
        const isStrip = p.type === "strip";
        const width = isStrip ? p.size / 2 : p.size;
        const height = isStrip ? p.size * 2 : p.size;

        return (
          <div
            key={p.id}
            className="absolute top-0"
            style={{
              left: `${p.left}%`,
              width: `${width}px`,
              height: `${height}px`,
              backgroundColor: p.color,
              borderRadius: isCircle ? "50%" : isStrip ? "2px" : "1px",
              transform: `rotate(${p.rotation}deg)`,
              animation: `confettiRain ${p.duration}s cubic-bezier(0.25, 1, 0.5, 1) ${p.delay}s forwards`,
              opacity: 0,
            }}
          />
        );
      })}
    </div>
  );
}
