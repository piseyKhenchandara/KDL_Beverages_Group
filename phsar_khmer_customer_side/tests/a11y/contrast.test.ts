import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Contrast is verified against the design tokens rather than the rendered DOM,
 * because jsdom neither computes layout nor applies the Tailwind stylesheet.
 */
const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");

/** Pulls a `--color-*` hex value out of the @theme block. */
function token(name: string): string {
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`token --color-${name} not found`);
  return match[1];
}

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.1 contrast ratio between two hex colours. */
function ratio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const WHITE = "#ffffff";

describe("body text contrast (needs 4.5:1)", () => {
  const cases: [string, string, string][] = [
    ["ink on white", token("ink"), WHITE],
    ["ink-soft on white", token("ink-soft"), WHITE],
    ["ink-faint on white", token("ink-faint"), WHITE],
    ["ink on surface-muted", token("ink"), token("surface-muted")],
    ["ink-soft on surface-muted", token("ink-soft"), token("surface-muted")],
    ["ink-faint on surface-muted", token("ink-faint"), token("surface-muted")],
    ["price on white", token("price"), WHITE],
    ["price on surface-muted", token("price"), token("surface-muted")],
    ["brand-dark on white", token("brand-dark"), WHITE],
    ["brand-deep on mint", token("brand-deep"), token("mint")],
    ["ink on mint", token("ink"), token("mint")],
    // Solid fills that carry white label text.
    ["white on brand-dark", WHITE, token("brand-dark")],
    ["white on brand-deep", WHITE, token("brand-deep")],
    ["white on ink", WHITE, token("ink")],
    // Promo gradients: checked at the LIGHT end, which is the worst case.
    ["white on promo-orange", WHITE, token("promo-orange")],
    ["white on promo-orange-deep", WHITE, token("promo-orange-deep")],
    ["white on promo-blue", WHITE, token("promo-blue")],
    ["white on promo-blue-deep", WHITE, token("promo-blue-deep")],
    ["white on meat", WHITE, token("meat")],
    ["white on meat-deep", WHITE, token("meat-deep")],
  ];

  for (const [label, fg, bg] of cases) {
    it(label, () => {
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("UI boundaries and indicators (needs 3:1)", () => {
  const cases: [string, string, string][] = [
    // Focus ring, selected borders, active dots, form control accents.
    ["brand-dark on white", token("brand-dark"), WHITE],
    ["brand-dark on mint", token("brand-dark"), token("mint")],
    // Every line-strong border in the UI sits on a white surface.
    ["line-strong on white", token("line-strong"), WHITE],
  ];

  for (const [label, fg, bg] of cases) {
    it(label, () => {
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(3);
    });
  }
});

describe("decorative-only tokens", () => {
  it("documents that `brand` is too light for white text, hence tint-only use", () => {
    // Guards the intent recorded in globals.css: if someone darkens `brand`
    // enough to pass, the tint/solid split can be revisited.
    expect(ratio(WHITE, token("brand"))).toBeLessThan(4.5);
  });

  it("star is a redundant indicator — the rating is also exposed as text", () => {
    // Rating renders role="img" with an aria-label and a visible numeric value,
    // so the gold fill is not the sole carrier of the information.
    expect(token("star")).toBe("#fdc040");
  });
});

describe("known-good sanity checks", () => {
  it("computes 21:1 for black on white", () => {
    expect(ratio("#000000", WHITE)).toBeCloseTo(21, 1);
  });

  it("computes 1:1 for identical colours", () => {
    expect(ratio(WHITE, WHITE)).toBe(1);
  });
});
