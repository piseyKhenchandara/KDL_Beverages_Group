/**
 * Generates every SVG placeholder used by the storefront into
 * `public/placeholders/`.
 *
 * Why a generator instead of committing art by hand: the illustrations share a
 * single flat-vector style (soft ground shadow, two-stop gradients, one accent
 * highlight). Keeping the style helpers in one place means the whole catalogue
 * can be restyled by editing a few functions.
 *
 * Run with:  node scripts/generate-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "placeholders");

/* ------------------------------------------------------------------ helpers */

const svg = (inner, w = 400, h = 400, viewBox) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox ?? `0 0 ${w} ${h}`}" width="${w}" height="${h}">` +
  inner +
  `</svg>`;

/** Vertical two-stop gradient definition. */
const vgrad = (id, from, to) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

/** Diagonal two-stop gradient definition. */
const dgrad = (id, from, to) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
  `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

/** Radial highlight used to fake a light source on round produce. */
const rgrad = (id, from, to) =>
  `<radialGradient id="${id}" cx="0.35" cy="0.3" r="0.8">` +
  `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></radialGradient>`;

/** Soft ground shadow so subjects do not float. */
const ground = (cx = 200, cy = 350, rx = 108, ry = 15) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#253d4e" opacity="0.10"/>`;

/** Specular dot. */
const shine = (cx, cy, rx, ry, rot = -25, o = 0.35) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" opacity="${o}" transform="rotate(${rot} ${cx} ${cy})"/>`;

/** A leaf as a rotated pointed ellipse plus a midrib. */
const leaf = (cx, cy, rx, ry, rot, fill, rib = "#ffffff") =>
  `<g transform="rotate(${rot} ${cx} ${cy})">` +
  `<path d="M ${cx} ${cy - ry} C ${cx + rx} ${cy - ry * 0.4} ${cx + rx} ${cy + ry * 0.4} ${cx} ${cy + ry} C ${cx - rx} ${cy + ry * 0.4} ${cx - rx} ${cy - ry * 0.4} ${cx} ${cy - ry} Z" fill="${fill}"/>` +
  `<path d="M ${cx} ${cy - ry * 0.8} L ${cx} ${cy + ry * 0.8}" stroke="${rib}" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>` +
  `</g>`;

/**
 * Banana drawing, shared by the standalone product art and the produce cluster.
 *
 * Built as a thick tapered crescent between two concentric arcs (centre
 * 250,250; radii 171 and 139). A thinner crescent reads as the letter "C".
 * Bounds are roughly x 74..300, y 68..302, so the visual centre is (187, 185) —
 * the cluster relies on that centre to place it.
 */
const bananaBody = (fill) =>
  `<path d="M80 268 A171 171 0 0 1 268 80 Q292 92 274 112 A139 139 0 0 0 130 256 Q104 276 80 268 Z" fill="${fill}"/>` +
  `<path d="M120 244 A150 150 0 0 1 250 108" stroke="#ffffff" stroke-opacity="0.38" stroke-width="14" fill="none" stroke-linecap="round"/>` +
  // Tips as small rotated ellipses so they stay visually attached to the body.
  `<ellipse cx="279" cy="91" rx="11" ry="7" fill="#7a5a24" transform="rotate(-42 279 91)"/>` +
  `<ellipse cx="90" cy="273" rx="11" ry="7" fill="#7a5a24" transform="rotate(-42 90 273)"/>`;

/* ------------------------------------------------------- product placeholders */

const products = {
  broccoli: () =>
    svg(
      `<defs>${vgrad("bl", "#4f9d4b", "#2f6f33")}${vgrad("bs", "#cfe3ae", "#a8c98a")}</defs>` +
      ground() +
      `<path d="M188 236 h24 v96 a12 12 0 0 1 -24 0 Z" fill="url(#bs)"/>` +
      `<path d="M150 250 q50 -18 100 0 q-8 22 -50 24 q-42 -2 -50 -24 Z" fill="#8fbf6d"/>` +
      `<g fill="url(#bl)">` +
      `<circle cx="200" cy="150" r="56"/><circle cx="146" cy="182" r="46"/>` +
      `<circle cx="254" cy="182" r="46"/><circle cx="172" cy="228" r="40"/>` +
      `<circle cx="230" cy="228" r="40"/>` +
      `</g>` +
      `<g fill="#63b25c" opacity="0.85">` +
      `<circle cx="180" cy="126" r="15"/><circle cx="222" cy="140" r="13"/>` +
      `<circle cx="140" cy="170" r="12"/><circle cx="262" cy="172" r="11"/>` +
      `<circle cx="204" cy="180" r="13"/>` +
      `</g>`,
    ),

  cabbage: () =>
    svg(
      `<defs>${rgrad("cb", "#eaf5da", "#a9cd86")}${vgrad("cl", "#8dc26a", "#5b9a48")}</defs>` +
      ground() +
      leaf(126, 196, 44, 62, -34, "url(#cl)") +
      leaf(274, 196, 44, 62, 34, "url(#cl)") +
      `<circle cx="200" cy="210" r="112" fill="url(#cb)"/>` +
      `<g stroke="#7cb45f" stroke-opacity="0.6" fill="none" stroke-width="5" stroke-linecap="round">` +
      `<path d="M118 190 q82 -60 164 0"/><path d="M126 232 q74 -46 148 0"/>` +
      `<path d="M152 272 q48 -34 96 0"/><path d="M200 100 v46"/>` +
      `</g>` +
      shine(158, 166, 34, 20),
    ),

  carrot: () =>
    svg(
      `<defs>${vgrad("cr", "#f79c30", "#e2650f")}</defs>` +
      ground(200, 352, 70, 12) +
      leaf(168, 108, 22, 46, -26, "#4f9d4b") +
      leaf(200, 94, 22, 50, 0, "#5cae54") +
      leaf(232, 108, 22, 46, 26, "#3f8a41") +
      `<path d="M200 344 L246 158 q-46 -22 -92 0 Z" fill="url(#cr)"/>` +
      `<g stroke="#c9550c" stroke-opacity="0.55" stroke-width="4" stroke-linecap="round">` +
      `<path d="M170 196 l24 8"/><path d="M180 240 l26 8"/><path d="M190 284 l20 6"/>` +
      `</g>` +
      `<path d="M166 168 q34 -14 68 0" stroke="#ffffff" stroke-opacity="0.4" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    ),

  spinach: () =>
    svg(
      `<defs>${vgrad("sp", "#5fae4f", "#2f7a37")}${vgrad("sp2", "#79c163", "#45914a")}</defs>` +
      ground(200, 348, 96, 13) +
      `<g stroke="#8cc06a" stroke-width="7" stroke-linecap="round" fill="none">` +
      `<path d="M200 336 q-6 -70 -44 -118"/><path d="M200 336 q0 -74 0 -132"/>` +
      `<path d="M200 336 q6 -70 44 -118"/>` +
      `</g>` +
      leaf(126, 178, 46, 76, -30, "url(#sp)") +
      leaf(274, 178, 46, 76, 30, "url(#sp)") +
      leaf(200, 150, 50, 84, 0, "url(#sp2)") +
      leaf(158, 236, 38, 60, -18, "#54a24d") +
      leaf(242, 236, 38, 60, 18, "#54a24d"),
    ),

  beetroot: () =>
    svg(
      `<defs>${rgrad("bt", "#a83a76", "#6d1743")}</defs>` +
      ground(200, 350, 84, 13) +
      `<g stroke="#8d2f5e" stroke-width="7" stroke-linecap="round" fill="none">` +
      `<path d="M196 168 q-14 -52 -34 -74"/><path d="M204 168 q14 -52 34 -74"/>` +
      `<path d="M200 168 v-76"/>` +
      `</g>` +
      leaf(150, 88, 30, 46, -34, "#4f9d4b") +
      leaf(250, 88, 30, 46, 34, "#4f9d4b") +
      leaf(200, 74, 28, 44, 0, "#5cae54") +
      `<path d="M200 176 c62 0 96 40 96 82 c0 44 -42 78 -96 78 c-54 0 -96 -34 -96 -78 c0 -42 34 -82 96 -82 Z" fill="url(#bt)"/>` +
      `<path d="M200 336 q10 18 2 34" stroke="#8d2f5e" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      shine(164, 216, 26, 15),
    ),

  tomato: () =>
    svg(
      `<defs>${rgrad("tm", "#ef4b3c", "#b81f18")}</defs>` +
      ground() +
      `<circle cx="200" cy="216" r="112" fill="url(#tm)"/>` +
      `<path d="M200 118 q-8 -26 -4 -40" stroke="#4f9d4b" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      `<g fill="#4f9d4b">` +
      leaf(150, 122, 20, 34, -62, "#4f9d4b") +
      leaf(250, 122, 20, 34, 62, "#4f9d4b") +
      leaf(176, 108, 17, 30, -26, "#5cae54") +
      leaf(224, 108, 17, 30, 26, "#5cae54") +
      `</g>` +
      shine(160, 176, 30, 18),
    ),

  cucumber: () =>
    svg(
      `<defs>${dgrad("cu", "#59a83f", "#2c6b2e")}</defs>` +
      ground(200, 348, 92, 13) +
      `<g transform="rotate(-32 200 210)">` +
      `<rect x="152" y="76" width="96" height="268" rx="48" fill="url(#cu)"/>` +
      `<rect x="168" y="96" width="26" height="228" rx="13" fill="#ffffff" opacity="0.22"/>` +
      `<g fill="#1f5324" opacity="0.5">` +
      `<circle cx="212" cy="130" r="6"/><circle cx="192" cy="176" r="6"/>` +
      `<circle cx="218" cy="212" r="6"/><circle cx="196" cy="258" r="6"/>` +
      `<circle cx="214" cy="296" r="6"/>` +
      `</g>` +
      `<rect x="188" y="60" width="24" height="24" rx="10" fill="#7cb45f"/>` +
      `</g>`,
    ),

  banana: () =>
    svg(
      `<defs>${vgrad("bn", "#fddc5c", "#e9a919")}</defs>` +
        ground(190, 312, 96, 13) +
        bananaBody("url(#bn)"),
    ),

  mango: () =>
    svg(
      `<defs>${rgrad("mg", "#fbc02d", "#e2760f")}</defs>` +
      ground() +
      leaf(268, 108, 26, 48, 44, "#4f9d4b") +
      `<path d="M258 122 q-16 12 -22 26" stroke="#3f8a41" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      // Tilted oval rather than a near-circle, which read as an orange.
      `<g transform="rotate(-22 200 222)">` +
      `<ellipse cx="200" cy="222" rx="88" ry="112" fill="url(#mg)"/>` +
      `<path d="M146 172 c30 -32 72 -42 106 -36" stroke="#ffffff" stroke-opacity="0.35" stroke-width="14" fill="none" stroke-linecap="round"/>` +
      `<path d="M254 184 c26 34 30 76 14 112" stroke="#d9451f" stroke-opacity="0.42" stroke-width="18" fill="none" stroke-linecap="round"/>` +
      `</g>`,
    ),

  watermelon: () =>
    svg(
      `<defs>${vgrad("wm", "#ef4b3c", "#c0271d")}</defs>` +
      ground(200, 300, 120, 14) +
      `<path d="M52 288 A148 148 0 0 1 348 288 Z" fill="#2f7a37"/>` +
      `<path d="M70 288 A130 130 0 0 1 330 288 Z" fill="#eef7e4"/>` +
      `<path d="M86 288 A114 114 0 0 1 314 288 Z" fill="url(#wm)"/>` +
      `<g fill="#33231c">` +
      `<ellipse cx="150" cy="240" rx="8" ry="12" transform="rotate(-18 150 240)"/>` +
      `<ellipse cx="200" cy="216" rx="8" ry="12"/>` +
      `<ellipse cx="250" cy="240" rx="8" ry="12" transform="rotate(18 250 240)"/>` +
      `<ellipse cx="176" cy="272" rx="8" ry="12" transform="rotate(-8 176 272)"/>` +
      `<ellipse cx="228" cy="272" rx="8" ry="12" transform="rotate(8 228 272)"/>` +
      `</g>` +
      `<path d="M52 288 h296" stroke="#1f5324" stroke-width="8" stroke-linecap="round"/>`,
    ),

  orange: () =>
    svg(
      `<defs>${rgrad("og", "#fda01f", "#e2650f")}</defs>` +
      ground() +
      leaf(258, 112, 28, 46, 46, "#4f9d4b") +
      `<circle cx="200" cy="216" r="112" fill="url(#og)"/>` +
      `<circle cx="200" cy="118" r="10" fill="#c9550c"/>` +
      `<g stroke="#ffffff" stroke-opacity="0.22" stroke-width="6" fill="none">` +
      `<path d="M200 108 v216"/><path d="M104 216 h192"/>` +
      `</g>` +
      shine(158, 176, 30, 18),
    ),

  grapes: () =>
    svg(
      `<defs>${rgrad("gp", "#9b5fc0", "#5a2a80")}</defs>` +
      ground(200, 352, 76, 12) +
      `<path d="M200 130 q6 -30 26 -44" stroke="#8d6236" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      leaf(248, 92, 30, 44, 34, "#4f9d4b") +
      `<g fill="url(#gp)">` +
      `<circle cx="200" cy="150" r="30"/><circle cx="158" cy="184" r="30"/>` +
      `<circle cx="242" cy="184" r="30"/><circle cx="200" cy="212" r="30"/>` +
      `<circle cx="138" cy="242" r="28"/><circle cx="262" cy="242" r="28"/>` +
      `<circle cx="200" cy="268" r="30"/><circle cx="166" cy="300" r="26"/>` +
      `<circle cx="234" cy="300" r="26"/>` +
      `</g>` +
      `<g fill="#ffffff" opacity="0.28">` +
      `<circle cx="190" cy="140" r="8"/><circle cx="148" cy="174" r="8"/>` +
      `<circle cx="232" cy="174" r="8"/><circle cx="190" cy="258" r="8"/>` +
      `</g>`,
    ),

  apple: () =>
    svg(
      `<defs>${rgrad("ap", "#ef4b3c", "#a8180f")}</defs>` +
      ground() +
      `<path d="M200 132 q4 -30 -8 -46" stroke="#8d6236" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      leaf(238, 106, 28, 40, 40, "#4f9d4b") +
      `<path d="M200 136 c-16 -16 -50 -16 -70 4 c-24 24 -28 74 -8 116 c18 38 46 76 78 76 c32 0 60 -38 78 -76 c20 -42 16 -92 -8 -116 c-20 -20 -54 -20 -70 -4 Z" fill="url(#ap)"/>` +
      shine(158, 186, 26, 16),
    ),

  beef: () =>
    svg(
      `<defs>${vgrad("bf", "#d2564f", "#94231f")}</defs>` +
      ground(200, 330, 110, 14) +
      `<path d="M96 168 c26 -40 92 -56 148 -44 c50 10 74 44 68 84 c-6 44 -54 74 -116 74 c-64 0 -106 -34 -108 -66 c-2 -20 0 -34 8 -48 Z" fill="url(#bf)"/>` +
      `<path d="M116 178 c24 -30 82 -44 130 -34" stroke="#e8908a" stroke-opacity="0.7" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      `<g stroke="#f2d3cf" stroke-opacity="0.75" stroke-width="6" fill="none" stroke-linecap="round">` +
      `<path d="M138 224 q34 -14 66 4"/><path d="M170 254 q36 -12 62 6"/>` +
      `<path d="M214 210 q26 8 34 26"/>` +
      `</g>` +
      `<path d="M258 236 c20 -6 34 4 34 20 c0 16 -14 26 -30 22 c-14 -4 -18 -38 -4 -42 Z" fill="#f6ecd8"/>`,
    ),

  chicken: () =>
    svg(
      `<defs>${rgrad("ck", "#f3c0b2", "#c96f5c")}</defs>` +
      ground(200, 348, 88, 13) +
      `<g transform="rotate(-14 200 200)">` +
      // Bone first, so the meat overlaps its top and only the shank shows.
      `<rect x="182" y="196" width="36" height="122" rx="18" fill="#f6ecd8"/>` +
      `<circle cx="176" cy="322" r="24" fill="#f6ecd8"/>` +
      `<circle cx="226" cy="320" r="21" fill="#efe2c6"/>` +
      `<path d="M192 236 v66" stroke="#e2d4b6" stroke-width="6" stroke-linecap="round"/>` +
      // Meat: teardrop, wider at the top.
      `<path d="M200 66 c50 0 84 40 84 92 c0 48 -30 84 -84 84 c-54 0 -84 -36 -84 -84 c0 -52 34 -92 84 -92 Z" fill="url(#ck)"/>` +
      `<path d="M154 110 c26 -24 60 -26 88 -8" stroke="#ffffff" stroke-opacity="0.45" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      `<path d="M160 196 q40 18 80 0" stroke="#b35a48" stroke-opacity="0.3" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      `</g>`,
    ),

  lamb: () =>
    svg(
      `<defs>${vgrad("lb", "#d76d63", "#992e28")}</defs>` +
      ground(200, 334, 112, 14) +
      `<path d="M100 216 c0 -40 48 -66 108 -66 c62 0 100 26 100 62 c0 40 -44 68 -104 68 c-60 0 -104 -26 -104 -64 Z" fill="url(#lb)"/>` +
      `<g stroke="#f6ecd8" stroke-width="16" stroke-linecap="round" fill="none">` +
      `<path d="M136 148 l-14 -58"/><path d="M182 140 l-8 -62"/>` +
      `<path d="M228 142 l4 -62"/><path d="M272 156 l16 -56"/>` +
      `</g>` +
      `<g stroke="#f2d3cf" stroke-opacity="0.8" stroke-width="6" fill="none" stroke-linecap="round">` +
      `<path d="M138 220 q40 -16 76 4"/><path d="M186 254 q38 -12 62 4"/>` +
      `</g>`,
    ),

  pork: () =>
    svg(
      `<defs>${rgrad("pk", "#f0a596", "#c1614f")}</defs>` +
      ground(200, 336, 104, 14) +
      // Cream fat rim, then the meat inset inside it — reads as a pork chop.
      `<path d="M84 208 c0 -54 58 -90 130 -90 c66 0 116 32 116 80 c0 56 -56 96 -128 96 c-70 0 -118 -36 -118 -86 Z" fill="#f6ecd8"/>` +
      `<path d="M104 208 c0 -42 50 -70 110 -70 c54 0 96 24 96 62 c0 44 -46 76 -108 76 c-58 0 -98 -28 -98 -68 Z" fill="url(#pk)"/>` +
      // Rib bone notched into the right edge.
      `<path d="M300 154 c26 -4 44 14 44 42 c0 30 -20 50 -46 46 c-20 -4 -24 -84 2 -88 Z" fill="#f6ecd8"/>` +
      `<path d="M312 178 c12 0 18 8 18 18 c0 10 -6 18 -18 18" fill="none" stroke="#e0d1b4" stroke-width="6" stroke-linecap="round"/>` +
      `<g stroke="#a94f3f" stroke-opacity="0.35" stroke-width="7" fill="none" stroke-linecap="round">` +
      `<path d="M140 200 q44 -18 82 4"/><path d="M164 244 q42 -14 68 6"/>` +
      `</g>` +
      shine(156, 176, 28, 15),
    ),

  milk: () =>
    svg(
      `<defs>${vgrad("mk", "#ffffff", "#dfe7ef")}${vgrad("mc", "#4d9fd6", "#2f77ad")}</defs>` +
      ground(200, 344, 84, 13) +
      // Gable-top carton: the roof spans the full body width so it does not
      // read as a bottle neck.
      `<path d="M132 152 h136 v170 a16 16 0 0 1 -16 16 h-104 a16 16 0 0 1 -16 -16 Z" fill="url(#mk)" stroke="#cfd8e3" stroke-width="4"/>` +
      `<path d="M132 152 l68 -50 l68 50 Z" fill="#eef3f8" stroke="#cfd8e3" stroke-width="4"/>` +
      `<path d="M200 102 v50" stroke="#cfd8e3" stroke-width="4"/>` +
      `<rect x="186" y="82" width="28" height="26" rx="8" fill="url(#mc)"/>` +
      `<rect x="132" y="200" width="136" height="82" fill="url(#mc)" opacity="0.14"/>` +
      `<g fill="#2f77ad">` +
      `<circle cx="200" cy="224" r="20" opacity="0.85"/>` +
      `<rect x="152" y="256" width="96" height="8" rx="4" opacity="0.55"/>` +
      `<rect x="170" y="272" width="60" height="8" rx="4" opacity="0.35"/>` +
      `</g>` +
      shine(158, 190, 10, 46, 0, 0.6),
    ),

  egg: () =>
    svg(
      `<defs>${rgrad("eg", "#fdf6e6", "#e4d4b4")}${rgrad("eg2", "#fbf1dc", "#d9c6a2")}</defs>` +
      ground(200, 340, 100, 14) +
      `<path d="M156 202 c0 -44 16 -80 44 -80 c28 0 44 36 44 80 c0 44 -20 76 -44 76 c-24 0 -44 -32 -44 -76 Z" fill="url(#eg)" transform="translate(-48 46) rotate(-14 200 200)"/>` +
      `<path d="M156 202 c0 -44 16 -80 44 -80 c28 0 44 36 44 80 c0 44 -20 76 -44 76 c-24 0 -44 -32 -44 -76 Z" fill="url(#eg2)" transform="translate(46 52) rotate(16 200 200)"/>` +
      `<path d="M156 190 c0 -48 18 -86 46 -86 c28 0 46 38 46 86 c0 46 -20 80 -46 80 c-26 0 -46 -34 -46 -80 Z" fill="url(#eg)"/>` +
      shine(180, 156, 14, 26, -16, 0.55),
    ),

  yogurt: () =>
    svg(
      `<defs>${vgrad("yg", "#ffffff", "#e6ecf2")}${vgrad("yl", "#f06292", "#c2185b")}</defs>` +
      ground(200, 338, 82, 13) +
      `<path d="M136 150 h128 l-16 172 a14 14 0 0 1 -14 12 h-68 a14 14 0 0 1 -14 -12 Z" fill="url(#yg)" stroke="#d7dfe8" stroke-width="4"/>` +
      `<rect x="126" y="126" width="148" height="30" rx="12" fill="url(#yl)"/>` +
      `<g fill="#c2185b" opacity="0.85">` +
      `<circle cx="200" cy="222" r="24"/>` +
      `</g>` +
      `<g fill="#f06292" opacity="0.55">` +
      `<circle cx="168" cy="264" r="10"/><circle cx="200" cy="276" r="10"/>` +
      `<circle cx="232" cy="264" r="10"/>` +
      `</g>` +
      shine(158, 200, 10, 40, 0, 0.55),
    ),

  "orange-juice": () =>
    svg(
      `<defs>${vgrad("oj", "#fdb022", "#e2650f")}${vgrad("og2", "#f4f8fb", "#dbe4ec")}</defs>` +
      ground(200, 344, 76, 12) +
      `<path d="M180 68 h40 v34 c0 10 22 20 22 44 v168 a18 18 0 0 1 -18 18 h-48 a18 18 0 0 1 -18 -18 v-168 c0 -24 22 -34 22 -44 Z" fill="url(#og2)" stroke="#cfd8e3" stroke-width="4"/>` +
      `<path d="M162 176 h76 v138 a12 12 0 0 1 -12 12 h-52 a12 12 0 0 1 -12 -12 Z" fill="url(#oj)"/>` +
      `<rect x="176" y="54" width="48" height="22" rx="8" fill="#2f7a37"/>` +
      `<circle cx="200" cy="226" r="20" fill="#ffffff" opacity="0.35"/>` +
      shine(176, 220, 6, 46, 0, 0.5),
    ),

  "coconut-water": () =>
    svg(
      `<defs>${rgrad("cw", "#a97a4d", "#6b4526")}</defs>` +
      ground(200, 344, 92, 13) +
      `<circle cx="200" cy="228" r="106" fill="url(#cw)"/>` +
      `<path d="M132 158 c34 -34 102 -34 136 0 c-34 22 -102 22 -136 0 Z" fill="#f6ecd8"/>` +
      `<rect x="188" y="88" width="24" height="80" rx="10" fill="#f06292" transform="rotate(16 200 128)"/>` +
      `<g fill="#5a3419" opacity="0.5">` +
      `<circle cx="164" cy="234" r="9"/><circle cx="236" cy="234" r="9"/><circle cx="200" cy="278" r="9"/>` +
      `</g>` +
      shine(160, 194, 24, 14),
    ),

  rice: () =>
    svg(
      `<defs>${vgrad("rc", "#e8d5b0", "#bfa06c")}${vgrad("rc2", "#f4e8cf", "#dcc59a")}</defs>` +
      ground(200, 344, 100, 14) +
      // Sack widens toward the base so it reads as filled fabric.
      `<path d="M132 168 h136 l18 138 a20 20 0 0 1 -20 22 h-132 a20 20 0 0 1 -20 -22 Z" fill="url(#rc)"/>` +
      // Cinched top with two folded ears.
      `<path d="M132 168 q10 -32 30 -40 q38 12 76 0 q20 8 30 40 Z" fill="url(#rc2)"/>` +
      `<path d="M162 128 q-30 -16 -34 -34 q26 -2 44 18 Z" fill="#e8d5b0"/>` +
      `<path d="M238 128 q30 -16 34 -34 q-26 -2 -44 18 Z" fill="#e8d5b0"/>` +
      `<path d="M136 166 q64 14 128 0" stroke="#a98b58" stroke-opacity="0.5" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      // Window showing the grain.
      `<rect x="150" y="206" width="100" height="80" rx="12" fill="#ffffff" opacity="0.9"/>` +
      `<g fill="#d8c39c">` +
      `<ellipse cx="172" cy="228" rx="15" ry="7" transform="rotate(-24 172 228)"/>` +
      `<ellipse cx="210" cy="224" rx="15" ry="7" transform="rotate(16 210 224)"/>` +
      `<ellipse cx="190" cy="248" rx="15" ry="7" transform="rotate(-6 190 248)"/>` +
      `<ellipse cx="226" cy="250" rx="15" ry="7" transform="rotate(28 226 250)"/>` +
      `<ellipse cx="172" cy="268" rx="15" ry="7" transform="rotate(12 172 268)"/>` +
      `<ellipse cx="212" cy="272" rx="15" ry="7" transform="rotate(-18 212 272)"/>` +
      `</g>` +
      `<g stroke="#a98b58" stroke-opacity="0.35" stroke-width="4" fill="none" stroke-linecap="round">` +
      `<path d="M126 306 h148"/><path d="M124 322 h152"/>` +
      `</g>`,
    ),

  "cooking-oil": () =>
    svg(
      `<defs>${vgrad("co", "#f6d14b", "#d99a12")}${vgrad("cg", "#f4f8fb", "#dbe4ec")}</defs>` +
      ground(200, 344, 72, 12) +
      `<path d="M182 66 h36 v36 c0 12 26 24 26 52 v162 a20 20 0 0 1 -20 20 h-48 a20 20 0 0 1 -20 -20 v-162 c0 -28 26 -40 26 -52 Z" fill="url(#cg)" stroke="#cfd8e3" stroke-width="4"/>` +
      `<path d="M160 168 h80 v146 a14 14 0 0 1 -14 14 h-52 a14 14 0 0 1 -14 -14 Z" fill="url(#co)"/>` +
      `<rect x="176" y="50" width="48" height="24" rx="8" fill="#2f7a37"/>` +
      `<rect x="166" y="210" width="68" height="52" rx="8" fill="#ffffff" opacity="0.8"/>` +
      leaf(200, 236, 14, 22, 0, "#4f9d4b") +
      shine(174, 200, 6, 40, 0, 0.5),
    ),
};

/* ------------------------------------------------------------ scene graphics */

/** Reusable little produce cluster used by hero and promo panels. */
const cluster = (x, y, scale) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">` +
  `<circle cx="-96" cy="-14" r="46" fill="#3f8a41"/>` +
  `<circle cx="-128" cy="-40" r="30" fill="#54a24d"/>` +
  `<circle cx="-62" cy="-42" r="30" fill="#54a24d"/>` +
  `<circle cx="-6" cy="6" r="44" fill="#ef4b3c"/>` +
  `<ellipse cx="-20" cy="-14" rx="12" ry="7" fill="#ffffff" opacity="0.3"/>` +
  `<circle cx="72" cy="-10" r="40" fill="#fda01f"/>` +
  `<ellipse cx="58" cy="-28" rx="11" ry="6" fill="#ffffff" opacity="0.3"/>` +
  // Full banana drawing scaled down and re-centred, rather than a bare
  // crescent — a lone crescent reads as a yellow letter C.
  `<g transform="translate(146 4) scale(0.42) translate(-187 -185)">${bananaBody("#f9c534")}</g>` +
  // Grape bunches. Clustered circles rather than single ellipses, which read as
  // flat purple pills at small sizes.
  `<g fill="#7b3f9d">` +
  `<circle cx="-54" cy="44" r="13"/><circle cx="-30" cy="44" r="13"/>` +
  `<circle cx="-66" cy="62" r="13"/><circle cx="-42" cy="62" r="13"/>` +
  `<circle cx="-18" cy="62" r="13"/><circle cx="-42" cy="80" r="13"/>` +
  `</g>` +
  `<g fill="#9b5fc0">` +
  `<circle cx="24" cy="48" r="12"/><circle cx="46" cy="48" r="12"/>` +
  `<circle cx="35" cy="66" r="12"/>` +
  `</g>` +
  `</g>`;

const scenes = {
  /**
   * Hero: wicker basket overflowing with produce.
   * The viewBox is cropped tight to the drawn content so the component does not
   * have to compensate for a band of empty canvas above the basket.
   */
  "hero-basket": () =>
    svg(
      `<defs>${vgrad("bk", "#d4a05c", "#a4713a")}${vgrad("bk2", "#e0b374", "#b5824a")}</defs>` +
        `<ellipse cx="240" cy="368" rx="180" ry="24" fill="#253d4e" opacity="0.10"/>` +
        cluster(232, 196, 0.95) +
        `<path d="M96 240 h288 l-30 116 a24 24 0 0 1 -24 18 h-180 a24 24 0 0 1 -24 -18 Z" fill="url(#bk)"/>` +
        `<rect x="82" y="222" width="316" height="34" rx="17" fill="url(#bk2)"/>` +
        `<g stroke="#8c5f2f" stroke-opacity="0.45" stroke-width="6" fill="none" stroke-linecap="round">` +
        `<path d="M126 268 l16 96"/><path d="M186 268 l8 100"/>` +
        `<path d="M246 268 l0 100"/><path d="M306 268 l-8 100"/>` +
        `<path d="M352 268 l-16 96"/><path d="M104 292 h272"/><path d="M110 326 h260"/>` +
        `</g>`,
      400,
      310,
      "58 95 400 310",
    ),

  /**
   * Produce spread for the promo banners.
   * Cropped tight for the same reason as the hero.
   */
  "promo-produce": () =>
    svg(
      `<ellipse cx="196" cy="236" rx="146" ry="18" fill="#253d4e" opacity="0.10"/>` +
        cluster(190, 150, 0.85),
      340,
      210,
      "38 62 340 210",
    ),

  /** Leafy spread for the green vegetables panel. */
  "panel-vegetables": () =>
    svg(
      `<ellipse cx="200" cy="252" rx="150" ry="22" fill="#0f3d24" opacity="0.18"/>` +
      `<circle cx="98" cy="182" r="52" fill="#3f8a41"/>` +
      `<circle cx="66" cy="146" r="32" fill="#54a24d"/>` +
      `<circle cx="130" cy="142" r="32" fill="#54a24d"/>` +
      leaf(196, 138, 44, 72, -14, "#5fae4f") +
      leaf(246, 158, 38, 62, 22, "#79c163") +
      `<circle cx="300" cy="196" r="44" fill="#ef4b3c"/>` +
      `<ellipse cx="286" cy="176" rx="12" ry="7" fill="#ffffff" opacity="0.3"/>` +
      `<path d="M170 244 L192 150 q-22 -12 -44 0 Z" fill="#f79c30"/>` +
      `<ellipse cx="250" cy="230" rx="46" ry="24" fill="#8dc26a"/>`,
      400,
      280,
    ),

  /** Meat spread for the dark-red panel. */
  "panel-meat": () =>
    svg(
      `<ellipse cx="200" cy="248" rx="146" ry="22" fill="#2b0605" opacity="0.35"/>` +
      `<path d="M62 186 c18 -34 74 -48 122 -38 c42 8 62 38 56 70 c-6 34 -46 60 -98 60 c-54 0 -92 -30 -92 -58 c0 -14 4 -24 12 -34 Z" fill="#c9524d"/>` +
      `<g stroke="#f2d3cf" stroke-opacity="0.7" stroke-width="6" fill="none" stroke-linecap="round">` +
      `<path d="M84 200 q34 -14 66 4"/><path d="M116 232 q34 -12 58 6"/>` +
      `</g>` +
      `<path d="M204 216 c0 -32 40 -54 90 -54 c52 0 82 22 82 50 c0 32 -36 56 -86 56 c-50 0 -86 -22 -86 -52 Z" fill="#d76d63"/>` +
      `<g stroke="#f6ecd8" stroke-width="14" stroke-linecap="round" fill="none">` +
      `<path d="M236 164 l-12 -48"/><path d="M276 158 l-6 -52"/>` +
      `<path d="M316 160 l4 -52"/><path d="M352 172 l14 -46"/>` +
      `</g>`,
      400,
      280,
    ),

  /** Empty-state cart line art. */
  "empty-cart": () =>
    svg(
      `<g fill="none" stroke="#adadad" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M56 72 h44 l44 168 h150"/>` +
      `<path d="M112 120 h216 l-26 96 h-164"/>` +
      `</g>` +
      `<circle cx="156" cy="292" r="22" fill="none" stroke="#adadad" stroke-width="12"/>` +
      `<circle cx="276" cy="292" r="22" fill="none" stroke="#adadad" stroke-width="12"/>` +
      `<g fill="#3bb77e" opacity="0.35">` +
      `<circle cx="190" cy="170" r="20"/><circle cx="240" cy="170" r="20"/><circle cx="290" cy="170" r="20"/>` +
      `</g>`,
      400,
      340,
    ),

  /** Brand mark: a woven basket with the handle clearly above the rim. */
  "logo-basket": () =>
    svg(
      // Handle first, arcing well above the rim so it never reads as a lid.
      `<path d="M20 19 a12 13 0 0 1 24 0" fill="none" stroke="#3bb77e" stroke-width="5" stroke-linecap="round"/>` +
        `<rect x="6" y="19" width="52" height="10" rx="5" fill="#3bb77e"/>` +
        `<path d="M11 29 h42 l-6 24 a4 4 0 0 1 -4 3 h-22 a4 4 0 0 1 -4 -3 Z" fill="#3bb77e"/>` +
        `<g stroke="#ffffff" stroke-opacity="0.65" stroke-width="3" stroke-linecap="round">` +
        `<path d="M23 34 l2 18"/><path d="M32 34 l0 18"/><path d="M41 34 l-2 18"/>` +
        `</g>` +
        `<path d="M14 41 h36" stroke="#ffffff" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>`,
      64,
      64,
    ),
};

/* ------------------------------------------------------------ payment chips */

const paymentChip = (label, bg, fg) =>
  svg(
    `<rect x="0" y="0" width="72" height="46" rx="8" fill="${bg}"/>` +
      `<text x="36" y="29" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="14" font-weight="700" fill="${fg}">${label}</text>`,
    72,
    46,
  );

const payments = {
  "pay-visa": () => paymentChip("VISA", "#1a1f71", "#ffffff"),
  "pay-mastercard": () => paymentChip("MC", "#eb001b", "#ffffff"),
  "pay-aba": () => paymentChip("ABA", "#0d3b66", "#ffffff"),
  "pay-wing": () => paymentChip("WING", "#00a651", "#ffffff"),
  "pay-cod": () => paymentChip("COD", "#f4f6fa", "#253d4e"),
};

/* --------------------------------------------------------------------- write */

mkdirSync(outDir, { recursive: true });

const all = { ...products, ...scenes, ...payments };
let count = 0;
for (const [name, render] of Object.entries(all)) {
  writeFileSync(join(outDir, `${name}.svg`), render(), "utf8");
  count += 1;
}

/**
 * Category circle icons.
 *
 * The product illustrations are drawn with generous padding on a 400x400
 * canvas, so at 40px they render as a small dot inside the circle. These
 * variants reuse the same art with a tighter square viewBox — no new drawing,
 * just a crop. Boxes stay square so nothing is distorted.
 */
const categoryCrops = {
  "cat-vegetables": ["broccoli", "70 83 260 260"],
  "cat-fruits": ["orange", "75 83 250 250"],
  "cat-meat": ["beef", "84 98 220 220"],
  "cat-dairy": ["milk", "65 75 270 270"],
  "cat-drinks": ["orange-juice", "56 49 290 290"],
  "cat-grocery": ["rice", "75 87 250 250"],
};

for (const [name, [source, viewBox]] of Object.entries(categoryCrops)) {
  const art = products[source]();
  const cropped = art
    .replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`)
    .replace(/width="\d+" height="\d+"/, 'width="200" height="200"');
  writeFileSync(join(outDir, `${name}.svg`), cropped, "utf8");
  count += 1;
}

console.log(`Wrote ${count} SVG placeholders to public/placeholders/`);
