"use client";

// Warp Carousel by Louis Studios.
// 140+ more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react";

/** Subtle vector detail rendered inside each card backdrop. */
export type WarpCardDetail = "slider" | "ring" | "wave" | "cross" | "none";

/** Supported vector glyph keys painted inside service cards. */
export type WarpCardIcon =
  | "globe"
  | "smartphone"
  | "package"
  | "brain"
  | "message"
  | "megaphone"
  | "code"
  | "gitbranch"
  | "settings";

/** One service or stat card on the carousel ring. */
export interface WarpCard {
  /** Stable identifier for the card. */
  id?: string;
  /** Numeric index label shown on service cards, e.g. "01". */
  badge?: string;
  /** Primary card title (auto-wrapped inside the card; explicit "\n" breaks also supported). */
  title: string;
  /** Optional concise summary paragraph shown inside the card. */
  subtitle?: string;
  /** Optional big thin numeral when rendering stat-style cards. */
  value?: string;
  /** Optional small superscript unit after numeral. */
  unit?: string;
  /** Small capability / highlight footer at the bottom left. */
  footer?: string;
  /** Vector glyph painted inside the card's top-right icon badge. */
  icon?: WarpCardIcon;
  /** Mesh gradient: up to 42 colours (6x7 grid smoothed with cubic B-spline). */
  mesh?: string[];
  /** Focal numeral / index fill gradient, left to right. */
  numeral?: [string, string];
  /** Colour of the ambient top/bottom edge glow when this card faces the viewer. */
  glow?: string;
  /** Subtle geometric texture graphic behind the typography. */
  detail?: WarpCardDetail;
  /** Accent colour for borders, footer dot, icon stroke, and backdrop detail. */
  accent?: string;
  /** Optional labels for detail graphics. */
  labels?: string[];
}

export interface WarpCarouselHandle {
  /** Imperatively sets continuous ring progress (0..N-1) without triggering React re-renders. */
  setProgress: (progress: number) => void;
}

export interface WarpCarouselProps {
  /** Cards displayed around the ring. */
  cards?: WarpCard[];
  /** Controlled front card index (pairs with onIndexChange). */
  index?: number;
  /** Initial uncontrolled card index. */
  defaultIndex?: number;
  /** Continuous external ring progress (when supplied, disables internal autoplay). */
  progress?: number;
  /** Called when front card index changes via drag, click, autoplay, or arrow keys. */
  onIndexChange?: (index: number) => void;
  /** Called when user clicks the currently centered front card. */
  onFrontCardClick?: (index: number) => void;
  /** Called when drag/click/arrow interaction wants to advance/rewind in external scroll mode. */
  onStepRequest?: (delta: number, currentRingIndex: number) => void;
  /** Spin automatically on a timer (ignored when external progress is controlled). */
  autoplay?: boolean;
  /** Seconds between autoplay spins. */
  interval?: number;
  /** Cards advanced per autoplay spin. */
  step?: number;
  /** Stage background colour. */
  background?: string;
  /** Optional global override for top/bottom glow colour. */
  glow?: string;
  /** Wide-lens edge distortion and flare strength (0..1). */
  warp?: number;
  /** Font stack used for canvas card typography. */
  font?: string;
  /** Deterministic freeze time for stills/tests. */
  seconds?: number;
  /** Accessible label for carousel region. */
  ariaLabel?: string;
  /** Minimum height override for responsive containers. */
  minHeight?: number | string;
  /** Extra class on the outer container. */
  className?: string;
  /** Extra inline styles on the outer container. */
  style?: React.CSSProperties;
}

const DEFAULT_FONT =
  '"Inter", "SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, "Helvetica Neue", Arial, sans-serif';

export const WARP_CAROUSEL_CARDS: WarpCard[] = [
  {
    badge: "01",
    title: "Web Development\n& WordPress",
    subtitle: "Responsive websites & React apps built for speed.",
    footer: "React • Next.js • E-commerce",
    icon: "globe",
    detail: "slider",
    numeral: ["#60a5fa", "#c084fc"],
    accent: "#7fe8ff",
    glow: "#3b82f6",
    mesh: [
      "#06142e", "#081c42", "#0b2459", "#0c2766", "#0b1f54", "#06132b",
      "#050d24", "#0b1d4d", "#15368a", "#1e44a8", "#163580", "#081436",
      "#070b22", "#14276b", "#2952cc", "#3b6df2", "#2848ad", "#0d1642",
      "#0b0924", "#1b2878", "#3555db", "#5b6cf7", "#4242ba", "#151247",
      "#0e0929", "#1d1b63", "#3235a3", "#4c3fd4", "#372796", "#160d3d",
      "#0a071f", "#141145", "#242275", "#35289c", "#281b70", "#120a33",
      "#060714", "#0b0d29", "#13174a", "#1c1a5e", "#151245", "#09081c",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Geometry: fitted ring trajectory in stage units (720 wide, 256x320) */
/* ------------------------------------------------------------------ */

const CW = 256;
const CH = 320;
const CR = 12;
const FOCAL = 734.103;
const G = {
  qA: 0.46401,
  XLA: 165.774,
  zA: 35.354,
  psiA: 1.44638,
  a1: 1.31454,
  a2: 1.10948,
  qB: 0.74999,
  XB: 204.525,
  ZB: 355.405,
  bB: 0.69311,
  bE: 0.04614,
  vC: 203.134,
  aC: 229.260,
  kB: 0.01087,
  bP: 0.99129,
  qPR: 1.01828,
  bPL: 1.00920,
  qPL: 1.07139,
};

type Pose = [number, number, number];

function poseAt(q0: number): Pose {
  let q = q0;
  if (Math.abs(q) < 1) q -= G.kB * Math.sin(Math.PI * q) ** 2;
  const s = q < 0 ? -1 : 1;
  const a = Math.abs(q);
  const half = CW / 2;
  if (a <= G.qA) {
    const t = a / G.qA;
    const xl = -half + (G.XLA + half) * Math.pow(t, G.a1);
    const zl = G.zA * t ** 4;
    const psi = G.psiA * Math.pow(t, G.a2);
    return [s * (xl + half * Math.cos(psi)), zl + half * Math.sin(psi), s * psi];
  }
  const dXL = ((G.XLA + half) * G.a1) / G.qA;
  const dZL = (G.zA * 4) / G.qA;
  const dps = (G.psiA * G.a2) / G.qA;
  let Hx: number;
  let Hz: number;
  if (a <= G.qB) {
    const L = G.qB - G.qA;
    const t = (a - G.qA) / L;
    const hx = G.XLA + CW * Math.cos(G.psiA);
    const hz = G.zA + CW * Math.sin(G.psiA);
    const dhx = dXL - CW * Math.sin(G.psiA) * dps;
    const dhz = dZL + CW * Math.cos(G.psiA) * dps;
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
    const h10 = t ** 3 - 2 * t ** 2 + t;
    const h01 = -2 * t ** 3 + 3 * t ** 2;
    const h11 = t ** 3 - t ** 2;
    Hx = h00 * hx + h10 * L * dhx * G.bB + h01 * G.XB + h11 * L * G.vC * G.bE;
    Hz = h00 * hz + h10 * L * dhz * G.bB + h01 * G.ZB;
  } else {
    const d = a - G.qB;
    Hx = G.XB + G.vC * d + G.aC * d * d;
    Hz = G.ZB;
  }
  const qP = s < 0 ? G.qPL : G.qPR;
  const bP = s < 0 ? G.bPL : G.bP;
  const LP = qP - G.qA;
  const tp = Math.min(1, (a - G.qA) / LP);
  const psi =
    (2 * tp ** 3 - 3 * tp ** 2 + 1) * G.psiA +
    (tp ** 3 - 2 * tp ** 2 + tp) * LP * dps * bP +
    (-2 * tp ** 3 + 3 * tp ** 2) * Math.PI;
  return [s * (Hx - half * Math.cos(psi)), Hz - half * Math.sin(psi), s * psi];
}

const TK = [0, 3, 6, 8, 10, 11, 12, 13, 14, 16, 18, 21, 25, 30, 36, 45, 55, 70, 88, 110];
const TB = [
  0, 0.02175, 0.12069, 0.22549, 0.35493, 0.43254, 0.51436, 0.5952, 0.6751, 0.83199,
  0.9709, 1.12669, 1.27958, 1.40975, 1.53561, 1.68385, 1.79183, 1.89191, 1.95233, 2,
];
const DRIFT = 0.06511;
const REST_PHASE = 81.828;
const STEP_FRAMES = 110;

const SLOPES = (() => {
  const n = TK.length;
  const h = TK.slice(1).map((x, i) => x - TK[i]);
  const dl = h.map((hi, i) => (TB[i + 1] - TB[i]) / hi);
  const d = new Array(n).fill(0);
  for (let k = 1; k < n - 1; k++) {
    if (dl[k - 1] * dl[k] <= 0) d[k] = 0;
    else {
      const w1 = 2 * h[k] + h[k - 1];
      const w2 = h[k] + 2 * h[k - 1];
      d[k] = (w1 + w2) / (w1 / dl[k - 1] + w2 / dl[k]);
    }
  }
  const v = (dl[0] + dl[n - 2]) / 2;
  d[0] = v;
  d[n - 1] = v;
  return d;
})();

function spin(frames: number): number {
  if (frames <= 0) return 0;
  if (frames >= STEP_FRAMES) return 1;
  let i = 0;
  while (i < TK.length - 2 && frames > TK[i + 1]) i++;
  const h = TK[i + 1] - TK[i];
  const t = (frames - TK[i]) / h;
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
  const h10 = t ** 3 - 2 * t ** 2 + t;
  const h01 = -2 * t ** 3 + 3 * t ** 2;
  const h11 = t ** 3 - t ** 2;
  return (h00 * TB[i] + h10 * h * SLOPES[i] + h01 * TB[i + 1] + h11 * h * SLOPES[i + 1]) / 2;
}

function spinN(frames: number, n: number): number {
  if (n <= STEP_FRAMES + 0.5) return spin((frames * STEP_FRAMES) / Math.max(1, n));
  const knee = 80;
  if (frames <= knee) return spin(frames);
  return spin(knee + ((frames - knee) * (STEP_FRAMES - knee)) / (n - knee));
}

const LEAD = (STEP_FRAMES - REST_PHASE) / 30;

function autoplayProgress(t: number, start: number, step: number, interval: number): number {
  if (t < LEAD) return start - step + DRIFT + step * spin(REST_PHASE + t * 30);
  const k = Math.floor((t - LEAD) / interval);
  const tau = (t - LEAD - k * interval) * 30;
  return start + k * step + DRIFT + step * spinN(tau, interval * 30);
}

/* ------------------------------------------------------------------ */
/* Colour & text helpers                                               */
/* ------------------------------------------------------------------ */

function parseColor(c: string, fallback: [number, number, number] = [0, 0, 0]): [number, number, number] {
  const s = (c || "").trim();
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(s);
  if (m) {
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map((x) => parseFloat(x));
    return [p[0] || 0, p[1] || 0, p[2] || 0];
  }
  if (typeof document !== "undefined" && s) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const cx = cv.getContext("2d");
    if (cx) {
      cx.fillStyle = s;
      cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    }
  }
  return fallback;
}

function rgba(c: [number, number, number], a: number) {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
}

function bspline(t: number, out: number[]) {
  const it = 1 - t;
  out[0] = (it * it * it) / 6;
  out[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
  out[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
  out[3] = (t * t * t) / 6;
}

function meshGrid(mesh: string[] | undefined): [number, number, number][] {
  const fallback = ["#141b3a", "#322b82", "#1e4da8", "#090c1e"];
  const src = mesh && mesh.length ? mesh : fallback;
  const cols = src.map((c) => parseColor(c));
  const out: [number, number, number][] = [];
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 6; i++) {
      if (cols.length === 42) out.push(cols[j * 6 + i]);
      else {
        const k = Math.min(cols.length - 1, Math.round(((j * 6 + i) / 41) * (cols.length - 1)));
        out.push(cols[k]);
      }
    }
  return out;
}

function paintMesh(ctx: CanvasRenderingContext2D, w: number, h: number, mesh: string[] | undefined) {
  const grid = meshGrid(mesh);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const wx = new Float32Array(w * 4);
  const ix = new Int32Array(w * 4);
  const tmp = [0, 0, 0, 0];
  for (let x = 0; x < w; x++) {
    const u = ((x + 0.5) / w) * 5;
    const i = Math.floor(u);
    bspline(u - i, tmp);
    for (let k = 0; k < 4; k++) {
      wx[x * 4 + k] = tmp[k];
      ix[x * 4 + k] = Math.min(5, Math.max(0, i - 1 + k));
    }
  }
  const row = new Float32Array(6 * 3);
  let seed = 1234567;
  for (let y = 0; y < h; y++) {
    const v = ((y + 0.5) / h) * 6;
    const j = Math.floor(v);
    bspline(v - j, tmp);
    row.fill(0);
    for (let k = 0; k < 4; k++) {
      const jj = Math.min(6, Math.max(0, j - 1 + k));
      const wy = tmp[k];
      for (let i = 0; i < 6; i++) {
        const c = grid[jj * 6 + i];
        row[i * 3] += c[0] * wy;
        row[i * 3 + 1] += c[1] * wy;
        row[i * 3 + 2] += c[2] * wy;
      }
    }
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let k = 0; k < 4; k++) {
        const wgt = wx[x * 4 + k];
        const i3 = ix[x * 4 + k] * 3;
        r += row[i3] * wgt;
        g += row[i3 + 1] * wgt;
        b += row[i3 + 2] * wgt;
      }
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const n = (seed / 0x7fffffff - 0.5) * 1.6;
      const o = (y * w + x) * 4;
      d[o] = r + n;
      d[o + 1] = g + n;
      d[o + 2] = b + n;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function fontStr(weight: number, px: number, family: string) {
  return `${weight} ${px}px ${family}`;
}

function sizeForCap(ctx: CanvasRenderingContext2D, weight: number, family: string, cap: number, sample = "0") {
  ctx.font = fontStr(weight, 100, family);
  const m = ctx.measureText(sample);
  const asc = m.actualBoundingBoxAscent || 71;
  return (cap / asc) * 100;
}

/** Word-wraps text cleanly within `maxWidth` up to `maxLines`, adding an ellipsis if overflowing. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  if (lines.length <= maxLines) return lines;
  const trimmed = lines.slice(0, maxLines);
  let last = trimmed[maxLines - 1];
  while (last.length > 3 && ctx.measureText(`${last}...`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  trimmed[maxLines - 1] = `${last}...`;
  return trimmed;
}

/** Draws clean Lucide-matched vector strokes for each service category inside the card icon container. */
function drawServiceIcon(
  ctx: CanvasRenderingContext2D,
  icon: WarpCardIcon | undefined,
  cx: number,
  cy: number,
  color: [number, number, number]
) {
  ctx.save();
  ctx.strokeStyle = rgba(color, 0.95);
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();

  switch (icon) {
    case "globe": {
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.ellipse(cx, cy, 3.6, 8, 0, 0, Math.PI * 2);
      break;
    }
    case "smartphone": {
      ctx.roundRect(cx - 5.2, cy - 8.5, 10.4, 17, 2.2);
      ctx.moveTo(cx - 1.5, cy + 5.5);
      ctx.lineTo(cx + 1.5, cy + 5.5);
      break;
    }
    case "package": {
      ctx.moveTo(cx, cy - 8.5);
      ctx.lineTo(cx + 7.5, cy - 4.2);
      ctx.lineTo(cx + 7.5, cy + 4.2);
      ctx.lineTo(cx, cy + 8.5);
      ctx.lineTo(cx - 7.5, cy + 4.2);
      ctx.lineTo(cx - 7.5, cy - 4.2);
      ctx.closePath();
      ctx.moveTo(cx - 7.5, cy - 4.2);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 7.5, cy - 4.2);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy + 8.5);
      break;
    }
    case "brain": {
      ctx.arc(cx - 2.6, cy - 2.5, 4.2, Math.PI * 0.4, Math.PI * 1.65);
      ctx.arc(cx - 2.6, cy + 2.8, 3.8, Math.PI * 0.85, Math.PI * 1.9);
      ctx.arc(cx + 2.6, cy - 2.5, 4.2, -Math.PI * 0.65, Math.PI * 0.6);
      ctx.arc(cx + 2.6, cy + 2.8, 3.8, -Math.PI * 0.1, Math.PI * 1.15);
      ctx.moveTo(cx, cy - 6.5);
      ctx.lineTo(cx, cy + 6.5);
      break;
    }
    case "message": {
      ctx.moveTo(cx - 7.5, cy - 5);
      ctx.lineTo(cx + 7.5, cy - 5);
      ctx.lineTo(cx + 7.5, cy + 4);
      ctx.lineTo(cx - 1.5, cy + 4);
      ctx.lineTo(cx - 6, cy + 8);
      ctx.lineTo(cx - 6, cy + 4);
      ctx.lineTo(cx - 7.5, cy + 4);
      ctx.closePath();
      break;
    }
    case "megaphone": {
      ctx.moveTo(cx - 7, cy - 1.5);
      ctx.lineTo(cx + 5.5, cy - 6.5);
      ctx.lineTo(cx + 5.5, cy + 5.5);
      ctx.lineTo(cx - 7, cy + 1.5);
      ctx.closePath();
      ctx.moveTo(cx - 4, cy + 2.2);
      ctx.lineTo(cx - 2.5, cy + 7.5);
      break;
    }
    case "code": {
      ctx.moveTo(cx - 3.5, cy - 4.5);
      ctx.lineTo(cx - 8, cy);
      ctx.lineTo(cx - 3.5, cy + 4.5);
      ctx.moveTo(cx + 3.5, cy - 4.5);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx + 3.5, cy + 4.5);
      ctx.moveTo(cx + 1.5, cy - 6.5);
      ctx.lineTo(cx - 1.5, cy + 6.5);
      break;
    }
    case "gitbranch": {
      ctx.arc(cx - 4.5, cy - 5.5, 2.2, 0, Math.PI * 2);
      ctx.moveTo(cx - 4.5, cy - 3.3);
      ctx.lineTo(cx - 4.5, cy + 5.5);
      ctx.moveTo(cx + 6.7, cy - 3);
      ctx.arc(cx + 4.5, cy - 3, 2.2, 0, Math.PI * 2);
      ctx.moveTo(cx + 4.5, cy - 0.8);
      ctx.bezierCurveTo(cx + 4.5, cy + 4, cx - 4.5, cy + 2, cx - 4.5, cy + 5.5);
      ctx.moveTo(cx - 2.3, cy + 5.5);
      ctx.arc(cx - 4.5, cy + 5.5, 2.2, 0, Math.PI * 2);
      break;
    }
    case "settings":
    default: {
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.moveTo(cx + 7, cy);
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      break;
    }
  }
  ctx.stroke();
  ctx.restore();
}

function paintCard(cv: HTMLCanvasElement, card: WarpCard, family: string) {
  const w = cv.width;
  const h = cv.height;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const k = w / CW;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  paintMesh(ctx, w, h, card.mesh);
  ctx.setTransform(k, 0, 0, k, 0, 0);

  // Subtle dark legibility wash + inner edge rim highlight so cards read crisply over vibrant meshes
  const scrim = ctx.createLinearGradient(0, 0, 0, CH);
  scrim.addColorStop(0, "rgba(4, 6, 14, 0.24)");
  scrim.addColorStop(0.55, "rgba(4, 6, 14, 0.34)");
  scrim.addColorStop(1, "rgba(4, 6, 14, 0.62)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, CW, CH);

  const white: [number, number, number] = [255, 255, 255];
  const accent = parseColor(card.accent || "#818cf8");

  // Preserve WarpCarousel's subtle kinetic graphic motif in the background
  const detail = card.detail || "none";
  if (detail === "ring") {
    const cx0 = 186;
    const cy0 = 92;
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const top = 0.5 + 0.5 * Math.cos(a + Math.PI / 2);
      const len = 3 + 4 * Math.abs(Math.sin(i * 7.3));
      ctx.strokeStyle = rgba(accent, 0.08 + 0.22 * top);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(cx0 + Math.cos(a) * 44, cy0 + Math.sin(a) * 44);
      ctx.lineTo(cx0 + Math.cos(a) * (44 + len), cy0 + Math.sin(a) * (44 + len));
      ctx.stroke();
    }
  } else if (detail === "wave") {
    for (let i = 0; i < 42; i++) {
      const x = 18 + i * 5.2;
      const hh = 2 + 10 * Math.abs(Math.sin(i * 1.4) * Math.cos(i * 0.45));
      ctx.fillStyle = i === 18 ? rgba(accent, 0.42) : rgba(white, 0.1);
      ctx.fillRect(x, 108 - hh, 1.4, hh * 2);
    }
  } else if (detail === "cross") {
    ctx.fillStyle = rgba(white, 0.1);
    ctx.fillRect(194, 48, 0.8, 108);
    ctx.fillRect(128, 102, 110, 0.8);
  } else if (detail === "slider") {
    const lg = ctx.createLinearGradient(20, 0, 236, 0);
    lg.addColorStop(0, rgba(accent, 0.1));
    lg.addColorStop(0.6, rgba(accent, 0.45));
    lg.addColorStop(1, rgba(accent, 0.12));
    ctx.fillStyle = lg;
    ctx.fillRect(20, 128, 216, 1.2);
  }

  // Subtle card hairline frame
  ctx.strokeStyle = rgba(white, 0.14);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, CW - 1, CH - 1, CR);
  ctx.stroke();

  ctx.textBaseline = "alphabetic";

  // Top row: Service badge pill + Lucide-matched vector icon
  const badgeText = card.badge ? `SERVICE ${card.badge}` : "ALGONIMATION";
  ctx.font = fontStr(600, 8.6, family);
  const bw = ctx.measureText(badgeText).width;
  ctx.fillStyle = rgba(white, 0.1);
  ctx.strokeStyle = rgba(accent, 0.45);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(18, 19, bw + 14, 18, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = rgba(white, 0.92);
  ctx.fillText(badgeText, 25, 31.2);

  // Top-right frosted icon container
  ctx.fillStyle = rgba(white, 0.08);
  ctx.strokeStyle = rgba(accent, 0.4);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.roundRect(CW - 50, 16, 32, 32, 9);
  ctx.fill();
  ctx.stroke();
  drawServiceIcon(ctx, card.icon, CW - 34, 32, accent);

  // Focal gradient index numeral (or optional stat value)
  const displayNum = card.value || card.badge || "01";
  const big = sizeForCap(ctx, 300, family, 36);
  const n0 = parseColor((card.numeral && card.numeral[0]) || "#ffffff");
  const n1 = parseColor((card.numeral && card.numeral[1]) || "#c7d2fe");
  ctx.font = fontStr(300, big, family);
  const vw = ctx.measureText(displayNum).width;
  const grad = ctx.createLinearGradient(18, 0, 18 + Math.max(vw, 48), 0);
  grad.addColorStop(0, rgba(n0, 1));
  grad.addColorStop(1, rgba(n1, 1));
  ctx.save();
  ctx.shadowColor = rgba(n1, 0.35);
  ctx.shadowBlur = 10 * k;
  ctx.fillStyle = grad;
  ctx.fillText(displayNum, 18, 102);
  ctx.restore();

  // Service title (auto-wrapped safely inside card margins)
  ctx.font = fontStr(600, 15.8, family);
  ctx.fillStyle = rgba(white, 0.97);
  const titleLines = wrapText(ctx, card.title || "", CW - 36, 3);
  let cursorY = 142;
  titleLines.forEach((ln) => {
    ctx.fillText(ln, 18, cursorY);
    cursorY += 20;
  });

  // Concise description
  if (card.subtitle) {
    ctx.fillStyle = rgba(white, 0.14);
    ctx.fillRect(18, cursorY - 6, 44, 1);
    cursorY += 12;
    ctx.font = fontStr(400, 10.6, family);
    ctx.fillStyle = rgba(white, 0.8);
    const descLines = wrapText(ctx, card.subtitle, CW - 36, 3);
    descLines.forEach((ln) => {
      ctx.fillText(ln, 18, cursorY);
      cursorY += 14.5;
    });
  }

  // Bottom capability footer
  if (card.footer) {
    ctx.fillStyle = rgba(accent, 0.95);
    ctx.beginPath();
    ctx.arc(21.5, 293.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = fontStr(500, 9.4, family);
    ctx.fillStyle = rgba(white, 0.88);
    const [footLine] = wrapText(ctx, card.footer, CW - 44, 1);
    if (footLine) ctx.fillText(footLine, 28, 296.5);
  }
}

function glowShape(pose: Pose): [number, number, number] {
  const [px, pz, ps] = pose;
  const c = Math.cos(ps);
  const sn = Math.sin(ps);
  if (c <= 0.02) return [0, 1, 0];
  const A = px;
  const B = FOCAL + pz;
  const tNear = B - 0.5 * CW * Math.abs(sn);
  let m = 0;
  let mx = 0;
  let mxx = 0;
  for (let u = -360; u <= 360; u += 3) {
    const h = Math.exp(-((Math.abs(u - 9) / 138) ** 4));
    if (h < 0.003) continue;
    const k = u / 1.8 / FOCAL;
    const den = sn * k - c;
    if (Math.abs(den) < 1e-4) continue;
    const s = (A - B * k) / den;
    const t = B + s * sn;
    if (t < 4) continue;
    if ((u / 1.8 / FOCAL) * t * sn - t * c >= 0) continue;
    const dsdk = (B * c - A * sn) / (den * den);
    const soft = Math.min(Math.abs(dsdk / FOCAL) * 2.2, 40) + 0.5;
    const cov = Math.max(0, Math.min(1, (CW * 0.5 - Math.abs(s)) / soft + 0.5));
    if (cov <= 0) continue;
    const near = Math.min(1, FOCAL / t);
    const rel = Math.exp(-((Math.max(t - tNear, 0) / 36) ** 1.5));
    const w = cov * near * near * rel * c * h;
    m += w;
    mx += w * u;
    mxx += w * u * u;
  }
  if (m < 0.5) return [0, 1, 0];
  const mu = mx / m;
  const sd = Math.sqrt(Math.max(1, mxx / m - mu * mu));
  const r = Math.max(6, sd / 0.581);
  return [mu, r, (m * 3) / (1.813 * r)];
}

/* ------------------------------------------------------------------ */
/* WebGL2 renderer                                                     */
/* ------------------------------------------------------------------ */

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uTex;
uniform vec2 uRes;
uniform float uUnit;
uniform vec4 uPose[8];
uniform vec3 uGlowCol[8];
uniform vec3 uGlowShape[8];
uniform vec3 uBg;
uniform float uWarp;
uniform float uMix;
out vec4 outColor;

const float F = ${FOCAL.toFixed(2)};
const float CW = ${CW.toFixed(1)};
const float CH = ${CH.toFixed(1)};
const float CR = ${CR.toFixed(1)};

float lensH(float a){
  if (a <= 232.0) return a;
  float k[9] = float[9](232.0, 238.0, 245.0, 253.0, 262.0, 275.0, 295.0, 325.0, 360.0);
  float d[9] = float[9](1.1759, 1.0671, 1.0156, 1.0965, 0.6487, 0.2700, -0.1991, -0.4782, -0.0318);
  float s = 232.0;
  for (int i = 0; i < 8; i++){
    if (a <= k[i]) break;
    float x = min(a, k[i+1]);
    float t = (x - k[i]) / (k[i+1] - k[i]);
    s += (x - k[i]) * mix(1.0, mix(d[i], d[i+1], t * 0.5), uWarp);
  }
  if (a > 360.0) s += (a - 360.0) * mix(1.0, d[8], uWarp);
  return s;
}
float lensS(float a){
  float t = clamp((a - 262.0) / 93.0, 0.0, 2.0);
  return 1.0 + uWarp * (0.42 * pow(t, 1.5) + 0.045 * smoothstep(320.0, 360.0, a));
}

float sdRound(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec4 shadeCard(vec4 pose, vec2 ps, float fx, float fy, out float depth){
  depth = 1e9;
  if (pose.w < 0.0) return vec4(0.0);
  float k = ps.x / F;
  float c = cos(pose.z), sn = sin(pose.z);
  float den = sn * k - c;
  if (abs(den) < 1e-5) return vec4(0.0);
  float A = pose.x, B = F + pose.y;
  float s = (A - B * k) / den;
  float t = B + s * sn;
  if (t < 4.0) return vec4(0.0);
  float y = t * ps.y / F;
  float dsdk = (B * c - A * sn) / (den * den);
  float fs = min(abs(dsdk / F) * fx, 48.0);
  float fyc = min(t / F * fy, 48.0);
  vec2 p = vec2(s, y);
  float d = sdRound(p, vec2(CW, CH) * 0.5, CR);
  vec2 q = abs(p) - vec2(CW, CH) * 0.5 + CR;
  vec2 n = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q);
  float fp = length(vec2(fs * n.x, fyc * n.y)) + 1e-4;
  if (d > fp) return vec4(0.0);
  float cov = clamp(0.5 - d / fp, 0.0, 1.0);
  if (cov <= 0.0) return vec4(0.0);
  vec2 uv = vec2(s / CW + 0.5, 0.5 - y / CH);
  vec4 tex = textureGrad(uTex, vec3(uv, pose.w), vec2(fs / CW, 0.0), vec2(0.0, fyc / CH));
  depth = t;
  return vec4(tex.rgb, 1.0) * cov;
}

vec4 scene(vec2 ps, float fx, float fy, int base){
  vec4 col[4];
  float dep[4];
  for (int i = 0; i < 4; i++) col[i] = shadeCard(uPose[base + i], ps, fx, fy, dep[i]);
  for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
      if (j < 3 - i && dep[j] > dep[j+1]) {
        float td = dep[j]; dep[j] = dep[j+1]; dep[j+1] = td;
        vec4 tc = col[j]; col[j] = col[j+1]; col[j+1] = tc;
      }
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 4; i++) acc += (1.0 - acc.a) * col[i];
  return acc;
}

vec4 glowAt(vec2 pu, float halfH, int base){
  vec4 sum = vec4(0.0);
  float gH = min(halfH, 288.0);
  float dy = min(abs((gH - 11.0) - pu.y), abs(pu.y + (gH - 12.0)));
  if (dy > 40.0) return sum;
  for (int i = 0; i < 4; i++){
    vec3 sh = uGlowShape[base + i];
    if (sh.z <= 0.0) continue;
    float E = exp(-pow(abs(pu.x - sh.x) / sh.y, 4.0));
    if (E < 0.002) continue;
    float v = exp(-pow(dy / (18.5 * (0.45 + 0.55 * sqrt(E))), 3.0));
    float w = sh.z * E * v;
    sum += vec4(uGlowCol[base + i] * w, w);
  }
  return sum;
}

vec3 stage(vec2 pu, float halfH, int base){
  vec4 g = glowAt(pu, halfH, base);
  if (g.a <= 0.0) return uBg;
  float I = clamp(g.a, 0.0, 1.0);
  vec3 drop = uBg - g.rgb / g.a;
  return uBg - drop * pow(vec3(I), vec3(0.8, 1.6, 1.0));
}

vec3 render(vec2 pu, float halfH, int base){
  float au = min(abs(pu.x), 360.0);
  float px = 1.0 / uUnit;
  vec3 bg = stage(pu, halfH, base);
  if (au < 236.0 || uWarp <= 0.0) {
    vec4 c = scene(pu, px, px, base);
    return c.rgb + (1.0 - c.a) * bg;
  }
  float e = 0.064 * uWarp * smoothstep(275.0, 360.0, au);
  float S0 = lensS(au);
  float sg = pu.x < 0.0 ? -1.0 : 1.0;
  float blur = 1.0 + 30.0 * pow(smoothstep(240.0, 340.0, au), 1.5) * uWarp;
  float fyb = 1.0 + 15.0 * smoothstep(280.0, 352.0, au) * uWarp;
  float gain = 1.0 + 0.17 * smoothstep(285.0, 350.0, au) * uWarp;
  vec3 acc;
  for (int ch = 0; ch < 3; ch++){
    float off = uWarp * (ch == 0 ? -20.92 : (ch == 1 ? 0.0 : 11.91));
    float h = lensH(au) + off * smoothstep(289.8, 344.9, au);
    float h0 = lensH(au - 0.5) + off * smoothstep(289.8, 344.9, au - 0.5);
    float h1 = lensH(au + 0.5) + off * smoothstep(289.8, 344.9, au + 0.5);
    float fx = px * max(abs(h1 - h0), 0.02) * blur;
    float S = S0 * (ch == 0 ? 1.0 + e : (ch == 1 ? 1.0 : 1.0 - e));
    vec4 c = scene(vec2(sg * h, pu.y / S), fx, px / S * fyb, base);
    c.rgb = min(c.rgb * gain, vec3(c.a));
    acc[ch] = (c.rgb + (1.0 - c.a) * bg)[ch];
  }
  return acc;
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 pu = (fc - 0.5 * uRes) / uUnit;
  float halfH = 0.5 * uRes.y / uUnit;
  vec3 col = render(pu, halfH, 0);
  if (uMix > 0.0) col = mix(col, render(pu, halfH, 4), uMix);
  outColor = vec4(col, 1.0);
}`;

interface GLState {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
  buf: WebGLBuffer;
  tex: WebGLTexture;
  loc: Record<string, WebGLUniformLocation | null>;
  layers: number;
  texW: number;
}

function createGL(canvas: HTMLCanvasElement): GLState | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  const buf = gl.createBuffer();
  const tex = gl.createTexture();
  if (!buf || !tex) {
    if (buf) gl.deleteBuffer(buf);
    if (tex) gl.deleteTexture(tex);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const loc: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ["uTex", "uRes", "uUnit", "uPose", "uGlowCol", "uGlowShape", "uBg", "uWarp", "uMix"]) {
    loc[n] = gl.getUniformLocation(prog, n);
  }
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  (tex as unknown as { aniso: unknown }).aniso = aniso;
  return { gl, prog, vs, fs, buf, tex, loc, layers: 0, texW: 0 };
}

function uploadCards(st: GLState, canvases: HTMLCanvasElement[]) {
  const { gl, tex } = st;
  const w = canvases[0].width;
  const h = canvases[0].height;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, w, h, canvases.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  canvases.forEach((cv, i) => {
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = (tex as unknown as { aniso: { TEXTURE_MAX_ANISOTROPY_EXT: number } | null }).aniso;
  if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  st.layers = canvases.length;
  st.texW = w;
}

/* ------------------------------------------------------------------ */
/* Canvas 2D fallback renderer                                         */
/* ------------------------------------------------------------------ */

function drawFallback(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  unit: number,
  poses: { pose: Pose; layer: number }[],
  canvases: HTMLCanvasElement[],
  bg: string,
  glows: [number, number, number][]
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const gH = Math.min(h / 2 / unit, 288);
  for (const p of poses) {
    if (p.layer < 0) continue;
    const [mu, r, amp] = glowShape(p.pose);
    const a = Math.min(1, amp) * 0.9;
    if (a < 0.01) continue;
    const rx = r * 1.35 * unit;
    const col = glows[p.layer] || [127, 208, 240];
    const rgb = `${col[0]}, ${col[1]}, ${col[2]}`;
    for (const yy of [h / 2 - (gH - 11) * unit, h / 2 + (gH - 12) * unit]) {
      ctx.save();
      ctx.translate(w / 2 + mu * unit, yy);
      ctx.scale(1, (20 * unit) / rx);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rg.addColorStop(0, `rgba(${rgb}, ${a})`);
      rg.addColorStop(0.55, `rgba(${rgb}, ${a * 0.55})`);
      rg.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = rg;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }
  }
  const proj = (X: number, Zb: number, Y: number) => {
    const D = FOCAL + Zb;
    return [w / 2 + ((X * FOCAL) / D) * unit, h / 2 - ((Y * FOCAL) / D) * unit];
  };
  const items = poses
    .filter((p) => p.layer >= 0)
    .map((p) => ({ ...p, depth: p.pose[1] }))
    .sort((a, b) => b.depth - a.depth);
  const strips = 32;
  const eps = 1.5 / Math.max(unit, 0.25);
  const half = CW / 2;
  const edgeY = (sv: number) => {
    const dx = Math.abs(sv) - (half - CR);
    if (dx <= 0) return CH / 2;
    return CH / 2 - CR + Math.sqrt(Math.max(0, CR * CR - Math.min(dx, CR) ** 2));
  };
  for (const it of items) {
    const [cx, zb, psi] = it.pose;
    const cv = canvases[it.layer];
    if (!cv) continue;
    const tpu = cv.width / CW;
    const cs = Math.cos(psi);
    const sn = Math.sin(psi);
    const at = (sv: number, y: number) => proj(cx + sv * cs, zb + sv * sn, y);
    for (let i = 0; i < strips; i++) {
      const s0 = -half + (CW * i) / strips - (i > 0 ? eps : 0);
      const s1 = -half + (CW * (i + 1)) / strips + (i < strips - 1 ? eps : 0);
      if (FOCAL + zb + s0 * sn < 10 || FOCAL + zb + s1 * sn < 10) continue;
      const n = Math.abs(s0) > half - CR - 1 || Math.abs(s1) > half - CR - 1 ? 6 : 1;
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        const sv = Math.max(-half, Math.min(half, s0 + ((s1 - s0) * k) / n));
        const pt = at(sv, edgeY(sv));
        if (k === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      for (let k = n; k >= 0; k--) {
        const sv = Math.max(-half, Math.min(half, s0 + ((s1 - s0) * k) / n));
        const pt = at(sv, -edgeY(sv));
        ctx.lineTo(pt[0], pt[1]);
      }
      ctx.closePath();
      ctx.clip();
      const sm = (s0 + s1) / 2;
      const tl = at(s0, CH / 2);
      const tr = at(s1, CH / 2);
      const mt = at(sm, CH / 2);
      const mb = at(sm, -CH / 2);
      const sx0 = (s0 + half) * tpu;
      const sw = (s1 - s0) * tpu;
      const ov = 1.025;
      const a = (tr[0] - tl[0]) / sw;
      const b = (tr[1] - tl[1]) / sw;
      const c = ((mb[0] - mt[0]) / cv.height) * ov;
      const d = ((mb[1] - mt[1]) / cv.height) * ov;
      const smx = (sm + half) * tpu;
      const ox = (mt[0] + mb[0]) / 2 - a * smx - c * (cv.height / 2);
      const oy = (mt[1] + mb[1]) / 2 - b * smx - d * (cv.height / 2);
      ctx.setTransform(a, b, c, d, ox, oy);
      const x0 = Math.max(0, sx0 - 1);
      const x1 = Math.min(cv.width, sx0 + sw + 1);
      ctx.drawImage(cv, x0, 0, x1 - x0, cv.height, x0, 0, x1 - x0, cv.height);
      ctx.restore();
    }
  }
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

interface Live {
  P: number;
  from: number;
  to: number;
  t0: number;
  n: number;
  v: number;
  mode: "rest" | "spin" | "drag" | "spring" | "fade" | "external";
  nextAuto: number;
  autoPending: boolean;
  fadeFrom: number;
  fadeT0: number;
  dragX: number;
  dragP: number;
  downX: number;
  moved: boolean;
  lastT: number;
  visible: boolean;
  hiddenAt: number;
}

export const WarpCarousel = React.forwardRef<WarpCarouselHandle, WarpCarouselProps>(function WarpCarousel(
  {
    cards = WARP_CAROUSEL_CARDS,
    index,
    defaultIndex = 0,
    progress,
    onIndexChange,
    onFrontCardClick,
    onStepRequest,
    autoplay = true,
    interval = 3.6667,
    step = 2,
    background = "#06070a",
    glow,
    warp = 1,
    font = DEFAULT_FONT,
    seconds,
    ariaLabel = "Services carousel",
    minHeight = 420,
    className,
    style,
  },
  ref
) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  const list = React.useMemo(() => {
    const src = cards && cards.length ? cards : WARP_CAROUSEL_CARDS;
    const out: WarpCard[] = [];
    while (out.length < 4) out.push(...src);
    return out;
  }, [cards]);

  const realCount = cards && cards.length ? cards.length : WARP_CAROUSEL_CARDS.length;
  const N = list.length;
  const stepN = Math.max(1, Math.round(step));
  const gap = Math.max(0.5, interval);

  const controlled = index !== undefined;
  const externalControlled = progress !== undefined || Boolean(onStepRequest);
  const [inner, setInner] = React.useState(defaultIndex);
  const current = controlled ? (index as number) : inner;
  const startIdx = React.useRef(progress ?? current).current;

  const live = React.useRef<Live>({
    P: progress ?? current,
    from: progress ?? current,
    to: progress ?? current,
    t0: 0,
    n: STEP_FRAMES,
    v: 0,
    mode: progress !== undefined ? "external" : "rest",
    nextAuto: Infinity,
    autoPending: false,
    fadeFrom: current,
    fadeT0: 0,
    dragX: 0,
    dragP: 0,
    downX: 0,
    moved: false,
    lastT: 0,
    visible: true,
    hiddenAt: 0,
  });

  const propsRef = React.useRef({
    onIndexChange,
    onFrontCardClick,
    onStepRequest,
    controlled,
    externalControlled,
    hasProgressProp: progress !== undefined,
    autoplay,
    gap,
    stepN,
    seconds,
    reduced,
    realCount,
  });
  propsRef.current = {
    onIndexChange,
    onFrontCardClick,
    onStepRequest,
    controlled,
    externalControlled,
    hasProgressProp: progress !== undefined,
    autoplay,
    gap,
    stepN,
    seconds,
    reduced,
    realCount,
  };

  const handles = React.useRef<{ kick: () => void; draw: () => void; scheduleDraw: () => void }>({
    kick: () => {},
    draw: () => {},
    scheduleDraw: () => {},
  });

  React.useImperativeHandle(
    ref,
    () => ({
      setProgress(nextP: number) {
        const L = live.current;
        if (L.mode === "drag") return;
        L.P = nextP;
        L.mode = "external";
        handles.current.scheduleDraw();
      },
    }),
    []
  );

  // Sync optional continuous `progress` prop when passed declaratively
  React.useEffect(() => {
    if (progress === undefined) return;
    const L = live.current;
    if (L.mode === "drag") return;
    L.P = progress;
    L.mode = "external";
    handles.current.scheduleDraw();
  }, [progress]);

  const lastIndex = React.useRef(current);
  const request = React.useCallback((next: number) => {
    const p = propsRef.current;
    if (p.onIndexChange) p.onIndexChange(mod(next, p.realCount));
    if (!p.controlled) setInner(next);
  }, []);

  // Discrete index animation when not driven continuously via external progress
  React.useEffect(() => {
    const prev = lastIndex.current;
    lastIndex.current = current;
    if (propsRef.current.hasProgressProp) return;
    if (prev === current) return;
    const L = live.current;
    let delta = current - prev;
    if (propsRef.current.controlled && Math.abs(delta) > realCount / 2) delta -= Math.sign(delta) * realCount;
    const now = performance.now() / 1000;
    const fromAuto = L.autoPending;
    L.autoPending = false;
    if (propsRef.current.reduced) {
      L.fadeFrom = L.P;
      L.P = Math.round(L.P) + delta;
      L.mode = "fade";
      L.fadeT0 = now;
    } else if (L.mode !== "spring") {
      const base = Math.round(L.P - DRIFT) + delta;
      L.from = L.P;
      L.to = base + DRIFT;
      L.t0 = now;
      L.n = fromAuto ? propsRef.current.gap * 30 : STEP_FRAMES;
      L.mode = "spin";
    }
    if (!fromAuto) L.nextAuto = now + propsRef.current.gap;
    handles.current.kick();
  }, [current, realCount]);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let gls: GLState | null = createGL(canvas);
    let ctx2d: CanvasRenderingContext2D | null = null;
    if (!gls) ctx2d = canvas.getContext("2d");
    let cardCanvases: HTMLCanvasElement[] = [];
    let texW = 0;
    let raf = 0;
    let extRaf = 0;
    let disposed = false;
    const bg = parseColor(background, [6, 7, 10]);
    const glowOverride = glow ? parseColor(glow) : null;
    const glowCols = list.map((c) => (glowOverride ? glowOverride : parseColor(c.glow || "#7fd0f0")));

    const paintAll = (w: number) => {
      cardCanvases = list.map((card) => {
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = Math.round((w * CH) / CW);
        paintCard(cv, card, font);
        return cv;
      });
      texW = w;
      if (gls) uploadCards(gls, cardCanvases);
    };

    let W = 0;
    let H = 0;
    let unit = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(2, Math.round(r.width * dpr));
      H = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== W) canvas.width = W;
      if (canvas.height !== H) canvas.height = H;
      const logicalW = r.width < 640 ? 480 : 700;
      const logicalH = 378;
      unit = Math.min(W / logicalW, H / logicalH);
      const maxTex = r.width < 768 ? 768 : 1024;
      const want = Math.min(maxTex, Math.max(384, Math.round(CW * unit * 1.45)));
      if (want !== texW) paintAll(want);
    };

    const poseSet = (P: number) => {
      const ids = Array.from({ length: N }, (_, c) => ({ c, q: mod(c - P + N / 2, N) - N / 2 }))
        .sort((a, b) => Math.abs(a.q) - Math.abs(b.q))
        .slice(0, 4);
      return ids.map(({ c, q }) => (Math.abs(q) > 2.05 ? { pose: [0, 0, 0] as Pose, layer: -1 } : { pose: poseAt(q), layer: c }));
    };

    const L = live.current;
    const progressAt = (now: number) => {
      const p = propsRef.current;
      if (p.seconds !== undefined) {
        if (p.reduced) {
          const k = p.seconds < LEAD ? 0 : Math.floor((p.seconds - LEAD) / p.gap) + 1;
          return { P: startIdx + k * p.stepN, Pb: 0, mix: 0 };
        }
        return { P: autoplayProgress(p.seconds, startIdx, p.stepN, p.gap), Pb: 0, mix: 0 };
      }
      if (L.mode === "external" || L.mode === "drag") {
        return { P: L.P, Pb: 0, mix: 0 };
      }
      if (L.mode === "spin") {
        const f = (now - L.t0) * 30;
        L.P = L.from + (L.to - L.from) * spinN(f, L.n);
        if (f >= L.n) L.mode = "rest";
      } else if (L.mode === "spring") {
        const dt = Math.min(0.034, Math.max(0, now - L.lastT));
        L.lastT = now;
        const sub = 4;
        for (let i = 0; i < sub; i++) {
          const acc = -60 * (L.P - L.to) - 13 * L.v;
          L.v += (acc * dt) / sub;
          L.P += (L.v * dt) / sub;
        }
        if (Math.abs(L.P - L.to) < 4e-4 && Math.abs(L.v) < 3e-3) {
          L.P = L.to;
          L.v = 0;
          L.mode = "rest";
        }
      } else if (L.mode === "fade") {
        const m = Math.min(1, (now - L.fadeT0) / 0.45);
        if (m >= 1) L.mode = "rest";
        return { P: L.P, Pb: L.fadeFrom, mix: 1 - m * m * (3 - 2 * m) };
      }
      return { P: L.P, Pb: 0, mix: 0 };
    };

    const poseArr = new Float32Array(32);
    const glowArr = new Float32Array(24);
    const shapeArr = new Float32Array(24);
    const fill = (set: { pose: Pose; layer: number }[], off: number) => {
      set.forEach((s, i) => {
        const j = off + i;
        poseArr[j * 4] = s.pose[0];
        poseArr[j * 4 + 1] = s.pose[1];
        poseArr[j * 4 + 2] = s.pose[2];
        poseArr[j * 4 + 3] = s.layer;
        const gc = s.layer >= 0 ? glowCols[s.layer] : [255, 255, 255];
        glowArr[j * 3] = gc[0] / 255;
        glowArr[j * 3 + 1] = gc[1] / 255;
        glowArr[j * 3 + 2] = gc[2] / 255;
        const gs = s.layer >= 0 ? glowShape(s.pose) : [0, 1, 0];
        shapeArr[j * 3] = gs[0];
        shapeArr[j * 3 + 1] = gs[1];
        shapeArr[j * 3 + 2] = gs[2];
      });
    };

    const draw = (now: number) => {
      if (disposed) return;
      const { P, Pb, mix } = progressAt(now);
      const setA = poseSet(P);
      if (gls) {
        const { gl, prog, loc } = gls;
        gl.viewport(0, 0, W, H);
        gl.useProgram(prog);
        fill(setA, 0);
        if (mix > 0) fill(poseSet(Pb), 4);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, gls.tex);
        gl.uniform1i(loc.uTex, 0);
        gl.uniform2f(loc.uRes, W, H);
        gl.uniform1f(loc.uUnit, unit);
        gl.uniform4fv(loc.uPose, poseArr);
        gl.uniform3fv(loc.uGlowCol, glowArr);
        gl.uniform3fv(loc.uGlowShape, shapeArr);
        gl.uniform3f(loc.uBg, bg[0] / 255, bg[1] / 255, bg[2] / 255);
        gl.uniform1f(loc.uWarp, Math.max(0, Math.min(1, warp)));
        gl.uniform1f(loc.uMix, mix);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (ctx2d) {
        const css = `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`;
        drawFallback(ctx2d, W, H, unit, setA, cardCanvases, css, glowCols);
        if (mix > 0) {
          ctx2d.globalAlpha = mix;
          drawFallback(ctx2d, W, H, unit, poseSet(Pb), cardCanvases, css, glowCols);
          ctx2d.globalAlpha = 1;
        }
      }
    };

    const loop = () => {
      raf = 0;
      if (disposed || !L.visible) return;
      const now = performance.now() / 1000;
      const p = propsRef.current;
      const autoActive = p.seconds === undefined && p.autoplay && !p.externalControlled && L.mode !== "external";
      if (autoActive && L.mode !== "drag" && L.mode !== "spring" && now >= L.nextAuto) {
        L.nextAuto = Math.max(L.nextAuto + p.gap, now + p.gap * 0.5);
        L.autoPending = true;
        request(lastIndex.current + p.stepN);
      }
      draw(now);
      const busy =
        p.seconds === undefined &&
        L.mode !== "external" &&
        (L.mode !== "rest" || autoActive);
      if (busy) raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (!raf && !disposed && L.visible) raf = requestAnimationFrame(loop);
    };

    const scheduleDraw = () => {
      if (extRaf || disposed || !L.visible) return;
      extRaf = requestAnimationFrame(() => {
        extRaf = 0;
        draw(performance.now() / 1000);
      });
    };

    handles.current = { kick, draw: () => draw(performance.now() / 1000), scheduleDraw };

    const t0 = performance.now() / 1000;
    const autoInit = propsRef.current.autoplay && !propsRef.current.reduced && propsRef.current.seconds === undefined && !propsRef.current.externalControlled;
    if (autoInit) {
      L.from = current - propsRef.current.stepN + DRIFT;
      L.to = current + DRIFT;
      L.t0 = t0 - REST_PHASE / 30;
      L.n = STEP_FRAMES;
      L.mode = "spin";
      L.P = L.from + (L.to - L.from) * spin(REST_PHASE);
      L.nextAuto = t0 + LEAD;
    } else {
      L.nextAuto = t0 + propsRef.current.gap;
    }

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now() / 1000);
    });
    ro.observe(wrap);

    const setVisible = (vis: boolean) => {
      const now = performance.now() / 1000;
      if (vis === L.visible) return;
      if (!vis) L.hiddenAt = now;
      else {
        const dt = now - L.hiddenAt;
        L.t0 += dt;
        L.fadeT0 += dt;
        L.nextAuto += dt;
        L.lastT = now;
      }
      L.visible = vis;
      if (vis) {
        draw(now);
        kick();
      }
    };

    let inView = true;
    const io = new IntersectionObserver((ents) => {
      inView = ents.some((e) => e.isIntersecting);
      setVisible(inView && document.visibilityState === "visible");
    });
    io.observe(wrap);
    const onVis = () => setVisible(inView && document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);

    let lost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      if (!lost) return;
      lost = false;
      gls = createGL(canvas);
      if (!gls) ctx2d = canvas.getContext("2d");
      texW = 0;
      resize();
      draw(performance.now() / 1000);
      kick();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;
    const repaint = () => {
      if (disposed) return;
      texW = 0;
      resize();
      draw(performance.now() / 1000);
    };
    fonts?.addEventListener?.("loadingdone", repaint);

    draw(t0);
    kick();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      if (extRaf) cancelAnimationFrame(extRaf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      fonts?.removeEventListener?.("loadingdone", repaint);
      if (gls) {
        gls.gl.deleteBuffer(gls.buf);
        gls.gl.deleteTexture(gls.tex);
        gls.gl.deleteProgram(gls.prog);
        gls.gl.deleteShader(gls.vs);
        gls.gl.deleteShader(gls.fs);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, background, glow, warp, font, N]);

  React.useEffect(() => {
    if (seconds !== undefined || progress !== undefined) handles.current.draw();
    else handles.current.kick();
  }, [seconds, autoplay, reduced, progress]);

  /* ---------------- interaction ---------------- */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (seconds !== undefined || e.button > 0) return;
    const L = live.current;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    L.mode = "drag";
    L.dragX = e.clientX;
    L.downX = e.clientX;
    L.dragP = L.P;
    L.v = 0;
    L.moved = false;
    L.lastT = performance.now() / 1000;
    handles.current.kick();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const L = live.current;
    if (L.mode !== "drag") return;
    const r = wrapRef.current!.getBoundingClientRect();
    const logicalW = r.width < 640 ? 480 : 700;
    const unitCss = Math.min(r.width / logicalW, r.height / 378);
    const now = performance.now() / 1000;
    const P = L.dragP - (e.clientX - L.dragX) / Math.max(unitCss * 300, 1);
    const dt = Math.max(1 / 240, now - L.lastT);
    L.v = 0.6 * L.v + 0.4 * ((P - L.P) / dt);
    L.P = P;
    L.lastT = now;
    if (Math.abs(e.clientX - L.downX) > 6) L.moved = true;
    handles.current.draw();
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const L = live.current;
    if (L.mode !== "drag") return;
    const now = performance.now() / 1000;
    const p = propsRef.current;
    L.nextAuto = now + gap;

    if (!L.moved) {
      L.mode = p.hasProgressProp ? "external" : "rest";
      if (p.hasProgressProp) L.P = L.dragP;
      const r = wrapRef.current!.getBoundingClientRect();
      const logicalW = r.width < 640 ? 480 : 700;
      const u = (e.clientX - r.left - r.width / 2) / Math.max(Math.min(r.width / logicalW, r.height / 378), 0.1);
      if (u > 140) {
        if (p.onStepRequest) p.onStepRequest(1, mod(Math.round(L.dragP), p.realCount));
        else request(lastIndex.current + 1);
      } else if (u < -140) {
        if (p.onStepRequest) p.onStepRequest(-1, mod(Math.round(L.dragP), p.realCount));
        else request(lastIndex.current - 1);
      } else {
        p.onFrontCardClick?.(mod(Math.round(L.dragP), p.realCount));
      }
      handles.current.draw();
      return;
    }

    if (now - L.lastT > 0.08) L.v = 0;

    if (p.onStepRequest) {
      const draggedDelta = L.P - L.dragP;
      const target = Math.round(L.P + L.v * 0.16);
      const from = Math.round(L.dragP);
      let delta = target - from;
      if (delta === 0 && Math.abs(draggedDelta) > 0.18) {
        delta = Math.sign(draggedDelta);
      }
      L.mode = "external";
      L.P = L.dragP;
      handles.current.draw();
      if (delta !== 0) p.onStepRequest(delta, mod(from, p.realCount));
      return;
    }

    const target = Math.round(L.P + L.v * 0.16);
    const from = Math.round(L.dragP - DRIFT);
    L.to = target;
    L.mode = "spring";
    L.lastT = now;
    const next = lastIndex.current + (target - from);
    if (next !== lastIndex.current) {
      lastIndex.current = next;
      if (p.onIndexChange) p.onIndexChange(mod(next, p.realCount));
      if (!p.controlled) setInner(next);
    }
    handles.current.kick();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const p = propsRef.current;
    if (p.onStepRequest) {
      p.onStepRequest(delta, mod(Math.round(live.current.P), p.realCount));
      return;
    }
    request(lastIndex.current + delta);
  };

  const front = list[mod(current, N)];

  return (
    <div
      ref={wrapRef}
      className={className ? `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070a] ${className}` : "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070a]"}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={onKeyDown}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight,
        aspectRatio: "5 / 4",
        overflow: "hidden",
        background,
        touchAction: "pan-y",
        userSelect: "none",
        cursor: "grab",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      />
      <div
        aria-live={externalControlled ? "off" : "polite"}
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}
      >
        {front
          ? `${front.badge ? `Service ${front.badge}: ` : ""}${front.title.replace(/\n/g, " ")}. ${front.subtitle || front.footer || ""}`
          : ""}
      </div>
    </div>
  );
});

export default WarpCarousel;
