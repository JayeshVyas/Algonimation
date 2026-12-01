"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/*
 * Algonimation Liquid Glass Logo Reveal: a liquid obsidian-crystal droplet expands into
 * a superellipse glass tile, magnifies and refracts the metallic silver Algonimation logo
 * across beveled optical edges, sweeps a platinum reflection across the surface, then
 * releases the crystal to leave the crisp metallic silver logo over the transparent stage.
 *
 * Self-contained single-pass WebGL2 engine with zero external animation dependencies.
 * Shader and spring timeline adapted from zanwei/glass-icon-reveal (MIT):
 * https://github.com/zanwei/glass-icon-reveal
 */

export type Look = "light" | "dark";

export interface GlassTuning {
  /** How far the slab stands above the logo, so how hard the rim bends it */
  opticalDepth: number;
  /** Colour split of everything the rim draws in */
  dispersion: number;
  /** Soft colour glow inside the rim */
  colorBleed: number;
  doubleBevel: number;
  bevelWidth: number;
  /** Superellipse exponent of the tile: 2 is a circle, ~5 an app icon */
  corner: number;
  cornerPull: number;
  cornerWidth: number;
  cornerFocus: number;
  edgeSmear: number;
  stretch: number;
  tilt: number;
  /** Ball-lens bulge of the young droplet */
  bulge: number;
  specular: number;
  halo: number;
  shadow: number;
  ripple: number;
  /** Droplet spring: 0 = no overshoot */
  bounce: number;
  /** Droplet spring period, seconds */
  response: number;
  startSize: number;
  startZoom: number;
  /** Seconds the logo takes to glide out of the droplet's magnification */
  glide: number;
  /** Seconds the logo stays in glass */
  present: number;
  drift: number;
  swell: number;
  focus: number;
  /** Soft band of light that crosses the glass while it holds the logo (0 = none) */
  sheen: number;
  /** How far the light turns round the rim while the glass holds, radians */
  lightTurn: number;
}

interface Settings extends GlassTuning {
  tileSize: number;
  logoScale: number;
  finalScale: number;
  logoOffset: [number, number];
  iconPlate: boolean;
  keepPlate: boolean;
  originalColors: boolean;
  background: string;
  plateColor: string;
  logoColor: string;
  hold: number;
}

const LIGHT: Settings = {
  tileSize: 256,
  logoScale: 0.7,
  finalScale: 0.69,
  logoOffset: [0, 0],
  iconPlate: false,
  keepPlate: false,
  originalColors: false,
  opticalDepth: 1.1,
  dispersion: 1.7,
  colorBleed: 1.25,
  doubleBevel: 1,
  bevelWidth: 0.14,
  corner: 4.8,
  cornerPull: 2.1,
  cornerWidth: 2.2,
  cornerFocus: 0.58,
  edgeSmear: 2.85,
  stretch: 0,
  tilt: 0.35,
  bulge: 1,
  specular: 1,
  halo: 0,
  shadow: 1,
  ripple: 1,
  bounce: 0,
  response: 0.42,
  startSize: 0.2,
  startZoom: 2.6,
  glide: 2.3,
  present: 2.4,
  drift: 0.12,
  swell: 0.5,
  focus: 1,
  sheen: 1,
  lightTurn: 0.9,
  hold: 1,
  background: "#e9e9eb",
  plateColor: "#ffffff",
  logoColor: "#0e1428",
};

const LOOKS: Record<Look, Settings> = {
  light: LIGHT,
  dark: {
    ...LIGHT,
    logoScale: 0.85,
    finalScale: 1.15,
    iconPlate: false,
    keepPlate: false,
    originalColors: true,
    tileSize: 360,
    halo: 0.35,
    shadow: 0.3,
    ripple: 0.5,
    startSize: 0.2,
    startZoom: 1.8,
    glide: 2.3,
    present: 2.4,
    drift: 0.05,
    opticalDepth: 1.1,
    bevelWidth: 0.18,
    dispersion: 0,
    colorBleed: 0,
    doubleBevel: 1,
    corner: 5,
    cornerPull: 1.4,
    edgeSmear: 1.2,
    specular: 1,
    tilt: 0,
    cornerWidth: 1.2,
    cornerFocus: 0.4,
    sheen: 0.8,
    lightTurn: 0.9,
    hold: 3,
    background: "#08090B",
    plateColor: "#101114",
    logoColor: "#D9DCE1",
  },
};

/* ------------------------------------------------------------------ *
 * Logo -> texture + signed distance field
 * ------------------------------------------------------------------ */
const TEX = 1024;
const BOX = 0.78;

interface LogoBounds {
  cxFrac: number;
  cyFrac: number;
  bwFrac: number;
  bhFrac: number;
  sw: number;
  sh: number;
}

interface LogoData {
  canvas: HTMLCanvasElement;
  sdf: Float32Array;
  bounds: LogoBounds;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("GlassIconReveal: the logo could not be loaded"));
    img.src = src;
  });
}

function isMarkup(logo: string) {
  return logo.trimStart().startsWith("<");
}

function svgToUrl(text: string) {
  const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== "svg") {
    throw new Error("GlassIconReveal: the SVG could not be read");
  }
  let w = parseFloat(svg.getAttribute("width") || "");
  let h = parseFloat(svg.getAttribute("height") || "");
  const vb = (svg.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number);
  if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) [w, h] = [vb[2], vb[3]];
  if (!(w > 0 && h > 0)) w = h = 100;
  const s = TEX / Math.max(w, h);
  svg.setAttribute("width", String(Math.round(w * s)));
  svg.setAttribute("height", String(Math.round(h * s)));
  const out = new XMLSerializer().serializeToString(svg).replace(/currentColor/g, "#ffffff");
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(out);
}

const logoUrl = (logo: string) => (isMarkup(logo) ? svgToUrl(logo) : logo);

function fitToTexture(source: CanvasImageSource, sw: number, sh: number) {
  const tmp = document.createElement("canvas");
  tmp.width = tmp.height = TEX;
  const tc = tmp.getContext("2d", { willReadFrequently: true });
  if (!tc) throw new Error("GlassIconReveal: 2D context unavailable");
  const s0 = Math.min(TEX / sw, TEX / sh);
  const dx0 = (TEX - sw * s0) / 2;
  const dy0 = (TEX - sh * s0) / 2;
  tc.drawImage(source, dx0, dy0, sw * s0, sh * s0);
  const d = tc.getImageData(0, 0, TEX, TEX).data;

  let opaque = true;
  for (let i = 3; i < d.length; i += 4 * 97) {
    if (d[i] < 250) {
      opaque = false;
      break;
    }
  }
  const key = [d[0], d[1], d[2]];
  const keyAlpha = (r: number, g: number, b: number) =>
    Math.min(1, Math.max(0, (Math.hypot(r - key[0], g - key[1], b - key[2]) / 441 - 0.08) / 0.2));

  let x0 = TEX;
  let y0 = TEX;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < TEX; y++) {
    for (let x = 0; x < TEX; x++) {
      const i = (y * TEX + x) * 4;
      const a = opaque ? keyAlpha(d[i], d[i + 1], d[i + 2]) * 255 : d[i + 3];
      if (a > 16) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error("GlassIconReveal: the logo is empty");
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;
  const s = (TEX * BOX) / Math.max(bw, bh);

  const bounds: LogoBounds = {
    cxFrac: (x0 + bw / 2 - dx0) / (sw * s0),
    cyFrac: (y0 + bh / 2 - dy0) / (sh * s0),
    bwFrac: bw / (sw * s0),
    bhFrac: bh / (sh * s0),
    sw,
    sh,
  };

  const out = document.createElement("canvas");
  out.width = out.height = TEX;
  const oc = out.getContext("2d", { willReadFrequently: true });
  if (!oc) throw new Error("GlassIconReveal: 2D output context unavailable");
  oc.imageSmoothingQuality = "high";
  oc.drawImage(
    source,
    TEX / 2 - (x0 + bw / 2 - dx0) * s,
    TEX / 2 - (y0 + bh / 2 - dy0) * s,
    sw * s0 * s,
    sh * s0 * s
  );
  const im = oc.getImageData(0, 0, TEX, TEX);
  const e = im.data;
  for (let i = 0; i < e.length; i += 4) {
    if (opaque) {
      e[i + 3] = Math.round(e[i + 3] * keyAlpha(e[i], e[i + 1], e[i + 2]));
    }
    if (e[i + 3] <= 12) {
      e[i] = 0;
      e[i + 1] = 0;
      e[i + 2] = 0;
      e[i + 3] = 0;
    }
  }
  oc.putImageData(im, 0, 0);
  return { canvas: out, bounds };
}

function buildSdf(canvas: HTMLCanvasElement) {
  const n = TEX * TEX;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("GlassIconReveal: unable to read SDF pixels");
  const alpha = ctx.getImageData(0, 0, TEX, TEX).data;
  const INF = 1e20;
  const outer = new Float64Array(n);
  const inner = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = alpha[i * 4 + 3] / 255;
    if (a >= 0.96) {
      outer[i] = 0;
      inner[i] = INF;
    } else if (a <= 0.02) {
      outer[i] = INF;
      inner[i] = 0;
    } else {
      const dd = 0.5 - a;
      outer[i] = dd > 0 ? dd * dd : 0;
      inner[i] = dd < 0 ? dd * dd : 0;
    }
  }
  const f = new Float64Array(TEX);
  const z = new Float64Array(TEX + 1);
  const v = new Uint16Array(TEX);
  edt(outer, f, v, z, INF);
  edt(inner, f, v, z, INF);
  const sdf = new Float32Array(n);
  for (let i = 0; i < n; i++) sdf[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / TEX;
  return sdf;
}

function edt(grid: Float64Array, f: Float64Array, v: Uint16Array, z: Float64Array, INF: number) {
  for (let x = 0; x < TEX; x++) edt1d(grid, x, TEX, f, v, z, INF);
  for (let y = 0; y < TEX; y++) edt1d(grid, y * TEX, 1, f, v, z, INF);
}

function edt1d(
  grid: Float64Array,
  offset: number,
  stride: number,
  f: Float64Array,
  v: Uint16Array,
  z: Float64Array,
  INF: number
) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  f[0] = grid[offset];
  for (let q = 1, k = 0, s = 0; q < TEX; q++) {
    f[q] = grid[offset + q * stride];
    const q2 = q * q;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < TEX; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    const qr = q - r;
    grid[offset + q * stride] = f[r] + qr * qr;
  }
}

const logoCache = new Map<string, Promise<LogoData>>();

function loadLogo(logo: string) {
  let job = logoCache.get(logo);
  if (!job) {
    job = loadImage(logoUrl(logo)).then((img) => {
      const { canvas, bounds } = fitToTexture(img, img.naturalWidth || TEX, img.naturalHeight || TEX);
      return { canvas, sdf: buildSdf(canvas), bounds };
    });
    logoCache.set(logo, job);
    job.catch(() => logoCache.delete(logo));
  }
  return job;
}

/* ------------------------------------------------------------------ *
 * Shader (transparent premultiplied-alpha compositing + silver crystal)
 * ------------------------------------------------------------------ */
const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uCenter;      // device px, GL coords
uniform float uTile;       // tile size, device px
uniform sampler2D uSdf;    // signed distance, texture units, + outside
uniform sampler2D uCol;    // premultiplied colour, mipmapped
uniform float uTexSize;
uniform float uBoxFrac;

uniform float uPlateScale; // plate size relative to the tile
uniform float uShapeN;     // superellipse exponent: 2 = circle
uniform float uCornerN;    // final exponent, used by the ghost
uniform float uOptics;     // 1 = full refraction, 0 = flat
uniform float uPlateAlpha; // 1 = glass shown, 0 = bare logo
uniform float uLogoHalf;   // logo half size in plate units (zoom included)
uniform vec2 uLogoOff;     // logo centre, plate units
uniform float uBold;       // stroke swell, in logo half-size units
uniform float uBlur;       // edge softness, plate units
uniform float uFrost;      // milky lift inside a young bubble
uniform float uDome;       // lens bulge height
uniform float uDrop;       // 1 while round droplet, 0 once tile formed
uniform float uPinch;      // corner stretch
uniform float uTilt;       // diagonal tilt
uniform float uRim;
uniform float uHalo;
uniform float uShadow;
uniform float uGhost;
uniform float uRipR;
uniform float uRipA;
uniform float uBare;       // 1 once the bare logo settles
uniform float uReach;
uniform float uCornerPull;
uniform float uStreak;
uniform float uWiden;
uniform float uSlab;
uniform float uEtaSpread;
uniform float uFocus;
uniform float uFocusK;
uniform float uFocusSplit;
uniform float uRimLine;
uniform float uCornerOn;
uniform float uDissolve;
uniform float uGlow;
uniform float uFaceDisp;
uniform float uVivid;

uniform float uDisp;
uniform float uDouble;
uniform float uBevelW;
uniform float uSpec;
uniform float uIconPlate;
uniform float uUseColor;
uniform float uLightScene;
uniform float uLightGlass;
uniform float uKeep;
uniform float uSheen;
uniform float uSweep;
uniform float uLightAng;

uniform vec3 uBg;
uniform vec3 uPlateCol;
uniform vec3 uLogoCol;

float px;

vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

vec4 logoAt(vec2 q, float blur, float aa) {
  float L = uLogoHalf;
  float k = 0.5 * uBoxFrac / L;
  vec2 uv = vec2(0.5 + (q.x - uLogoOff.x) * k, 0.5 - (q.y - uLogoOff.y) * k);
  float d = texture(uSdf, uv).r / k;
  float w = 0.75 * aa + blur;
  float a = 1.0 - smoothstep(-w, w, d - uBold * L);
  vec3 c = uLogoCol;
  if (uUseColor > 0.5) {
    float lod = log2(max(1.0, w * k * uTexSize));
    vec4 c0 = textureLod(uCol, uv, lod);
    vec4 c1 = textureLod(uCol, uv, min(lod + 2.0, 4.0));
    vec3 col1 = c1.rgb / max(c1.a, 1e-4);
    vec3 col0 = c0.rgb / max(c0.a, 1e-4);
    c = mix(col1, col0, smoothstep(0.08, 0.45, c0.a));
  }
  return vec4(c, a);
}

float shape(vec2 p, float scale, float n, out vec2 nOut, out float g, out vec2 dg) {
  vec2 pp = p / scale;
  vec2 a = max(abs(pp), vec2(1e-6));
  g = pow(pow(a.x, n) + pow(a.y, n), 1.0 / n);
  dg = sign(pp) * pow(a, vec2(n - 1.0)) * pow(max(g, 1e-6), 1.0 - n);
  float dgl = max(length(dg), 1e-6);
  nOut = dg / dgl;
  return (g - 1.0) / dgl * scale;
}

float contourRadius(vec2 p, float scale, float n) {
  vec2 a = max(abs(p / scale), vec2(1e-4));
  vec2 a1 = pow(a, vec2(n - 1.0));
  vec2 a2 = pow(a, vec2(n - 2.0));
  float k = (n - 1.0) * (a2.x * a1.y * a1.y + a2.y * a1.x * a1.x) / pow(max(dot(a1, a1), 1e-30), 1.5);
  return scale / max(k, 1e-3);
}

vec2 refractSample(float x, float bwF, float eta, float R, vec2 dirOut, vec2 p, float dome, float offMul) {
  float u = clamp(1.0 - x, 0.0, 0.995);
  float th = asin(u), thr = asin(u / eta);
  float z = uSlab + bwF * sqrt(1.0 - u * u);
  float off = offMul * z * tan(th - thr);
  off = off / (1.0 + off / (6.0 * R));
  return p - (dirOut * off + p * dome) * uOptics;
}

float gauss(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
float band(float x, float a, float b, float w) { return smoothstep(a - w, a, x) * (1.0 - smoothstep(b, b + w, x)); }

float bump(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
vec3 spectrum(float x) {
  return vec3(bump(x, 0.34, 0.2) + 0.08 * bump(x, 0.93, 0.05), bump(x, 0.58, 0.1), bump(x, 0.8, 0.11));
}

// Neutral metallic Platinum & Silver highlights (no cool blue cast)
const vec3 PLATINUM = vec3(0.851, 0.863, 0.882);
const vec3 PEARL = vec3(0.961, 0.961, 0.969);

void main() {
  px = 2.0 / uTile;
  vec2 p = (gl_FragCoord.xy - uCenter) * px;

  vec4 lg = logoAt(p, uBlur, px);
  float plainA = clamp(lg.a * uBare, 0.0, 1.0);
  vec4 plainP = vec4(lg.rgb * plainA, plainA);

  vec2 nOut, dg; float g;
  float sd = shape(p, uPlateScale, uShapeN, nOut, g, dg);
  float s = -sd;
  float bw = max(uBevelW, 0.004) * uPlateScale;
  float x = clamp(s / bw, 0.0, 1.0);
  float R = contourRadius(p, uPlateScale, uShapeN);
  vec2 pq = p * p;
  float diag = 4.0 * pq.x * pq.y / max((pq.x + pq.y) * (pq.x + pq.y), 1e-6);
  float tilt = mix(1.0 - uTilt, 1.0, smoothstep(-0.02, 0.02, p.x * p.y));
  float pinchPart = uPinch * min(g * g, 1.0) * diag * diag * tilt;
  float dome = uDome * (1.0 - min(g * g, 1.0)) + pinchPart;
  vec2 dirOut = normalize(mix(nOut, p / max(length(p), 1e-4), 0.2));
  float cornerness = max(smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y), smoothstep(0.15, 0.75, diag));
  float offMul = 1.0 + 0.4 * max(uCornerPull - 1.0, 0.0) * tilt * cornerness * uCornerOn;
  vec2 focus = sign(p) * (pow(0.5, 1.0 / uShapeN) - uFocus * 0.70710678) * uPlateScale;
  float focusW = tilt * cornerness * uOptics * uCornerOn;
  float bwF = max(uReach, 0.004) * (1.0 + uWiden * tilt * cornerness * uCornerOn);
  float xf = clamp(s / bwF, 0.0, 1.0);
  vec2 qc = refractSample(xf, bwF, 1.5, R, dirOut, p, dome, offMul);
  float foot = max(max(length(dFdx(qc)), length(dFdy(qc))), 0.25 * px);

  // Backdrop layers over transparent WaveMesh stage (premultiplied RGBA)
  vec3 bgRgb = vec3(0.0);
  float bgA = 0.0;

  if (uGhost > 0.001) {
    vec2 gn, gdg; float gg;
    float gsd = shape(p, 1.0, uCornerN, gn, gg, gdg);
    float gA = uGhost * 0.11 * (1.0 - smoothstep(-0.16, 0.14, gsd));
    bgRgb += PLATINUM * gA;
    bgA = clamp(bgA + gA, 0.0, 1.0);
  }

  float outside = max(sd, 0.0);
  if (uRipA > 0.001) {
    float d0 = (uRipR - 1.0) * uPlateScale;
    float rx = (sd - d0) / 0.022;
    float ring = exp(-rx * rx);
    float ringL = uRipA * ring * 0.18 * (0.55 + 0.45 * dot(nOut, normalize(vec2(-0.5, 0.8))));
    bgRgb += PLATINUM * ringL;
    bgA = clamp(bgA + ringL, 0.0, 1.0);
  }

  float shadowFall = max(sd, 0.0) / (0.9 * uPlateScale);
  float shadA = uShadow * 0.24 * exp(-shadowFall * shadowFall) * step(0.0, sd) * (1.0 - uDissolve * (1.0 - uKeep));
  bgA = clamp(bgA + shadA * (1.0 - bgA), 0.0, 1.0);

  vec3 haloCol = mix(PLATINUM, vec3(1.0), uLightScene);
  float haloAmt = clamp(
    uHalo * (0.28 * exp(-outside / (0.025 * uPlateScale)) + 0.07 * exp(-outside / (0.12 * uPlateScale))),
    0.0,
    1.0
  ) * step(0.0, sd) * (1.0 - uDissolve * (1.0 - uKeep));
  bgRgb = bgRgb * (1.0 - haloAmt) + haloCol * haloAmt;
  bgA = clamp(bgA + haloAmt * (1.0 - bgA), 0.0, 1.0);

  vec4 colP = vec4(bgRgb, bgA);
  float soft = px + uBlur * 0.8 + 0.06 * uDissolve * (1.0 - uKeep) * uPlateScale;

  if (sd < soft) {
    float y1 = 1.0 - x;
    const float K = 2.6;
    float base1 = max(1.0 - pow(y1, K), 1e-4);
    float db = min(pow(y1, K - 1.0) * pow(base1, 1.0 / K - 1.0), 25.0);
    float s1 = bw * 0.62;
    float w2 = bw * 0.22;
    float t2 = clamp((s - s1) / w2, -1.0, 1.0);
    float dh2 = uDouble * bw * 0.16;
    float dd = dh2 * 0.5 * cos(t2 * 1.5707963) * 1.5707963 / w2 * step(abs(t2), 0.999);
    vec2 gDome = -uDome * 2.0 * g * dg * step(g, 1.0);
    vec2 grad = -(db + dd) * nOut + gDome;

    vec3 back = mix(uPlateCol, uPlateCol * 1.25, uIconPlate);
    vec3 liftG = mix(back + vec3(0.06), mix(back, vec3(1.0), 0.55), uLightGlass);
    float rblur = uBlur + 0.05 * length(qc - p) + min(uGlow * uOptics * (1.0 - xf) * foot / px, 0.04);

    float cornerW = smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y);
    float streak = 0.35 * uStreak * bw * mix(0.15, 1.0, cornerW) * pow(1.0 - xf, 1.5) * uOptics;
    vec2 tangent = vec2(-nOut.y, nOut.x);

    vec3 acc = vec3(0.0), accLogoRgb = vec3(0.0), accLogoW = vec3(0.0), wsum = vec3(0.0);
    for (int i = 0; i < 20; i++) {
      float lam = (float(i) + 0.5) / 20.0;
      float c = uDisp * (1.0 - 2.0 * lam);
      vec2 along = tangent * (streak * 2.0 * (fract(float(i) * 0.618034 + 0.31) - 0.5));
      float cf = uDisp * (1.0 - 2.0 * lam) * (lam > 0.5 ? 1.0 : 0.5);
      vec2 sp = refractSample(xf, bwF, 1.5 + uEtaSpread * c, R, dirOut, p + along,
                              dome + pinchPart * 0.3 * c, offMul);
      vec2 focusL = focus - sign(p) * (0.70710678 * uFocusSplit * c * uPlateScale);
      float wFocus = pow(1.0 - xf, uFocusK) * smoothstep(0.0, uRimLine * (1.0 + 0.6 * c), xf);
      sp = mix(sp, mix(p + along, focusL, wFocus), focusW);
      float faceOnly = smoothstep(0.7, 1.0, xf) * uOptics;
      sp *= 1.0 + uFaceDisp * cf * faceOnly;
      vec4 l = logoAt(sp, rblur + 0.12 * streak + uFaceDisp * 0.5 * max(c, 0.0) * faceOnly, foot);
      vec3 w = spectrum(lam);
      acc += mix(back, l.rgb, l.a) * w;
      accLogoRgb += l.rgb * l.a * w;
      accLogoW += l.a * w;
      wsum += w;
    }

    vec3 trans = acc / wsum;
    float tl = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    trans = clamp(tl + (trans - tl) * (1.0 + uVivid * uOptics * clamp(uDisp, 0.0, 1.0)), 0.0, 1.0);
    float transA = clamp(dot(accLogoW / wsum, vec3(0.3333)), 0.0, 1.0);

    float hazeLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float hazeGate = mix(1.0 - smoothstep(0.25, 0.75, hazeLum), smoothstep(0.25, 0.75, hazeLum), uLightGlass);
    trans = mix(trans, liftG, uFrost * 0.45 * hazeGate);

    float glassAmt = pow(1.0 - uDissolve, 1.5);
    float lit = uSpec * glassAmt;
    vec3 rimCol = mix(PLATINUM, PEARL, uLightGlass);

    vec3 Nl = normalize(vec3(-grad, 1.0));
    float edge = 1.0 - Nl.z;
    vec2 ldir = rot(normalize(vec2(-0.62, 0.78)), uLightAng);
    float side = dot(nOut, ldir);
    float fres = pow(edge, 1.5);
    vec3 rim = rimCol * fres * (0.35 + 0.65 * max(side, -side * 0.8)) * uRim * 0.68;
    vec3 Hv = normalize(normalize(vec3(-0.45, 0.6, 0.66)) + vec3(0.0, 0.0, 1.0));
    float spc = pow(max(dot(Nl, Hv), 0.0), 140.0) * 0.85 * smoothstep(0.0, 0.25, y1);
    vec3 dropRim = mix(vec3(0.0), rimCol, uDrop * 0.4 * uSpec * (1.0 - smoothstep(0.0, 0.1 * uPlateScale, s)));

    float sweepD = dot(p / uPlateScale, normalize(vec2(0.8, 0.6))) - uSweep;
    float sheenAmt = uSheen * glassAmt * exp(-sweepD * sweepD / 0.03) * (0.55 + 0.45 * (1.0 - x));
    vec3 specTotal = (rim + vec3(spc) + dropRim * (1.0 - uDrop * 0.15)) * lit + PEARL * sheenAmt * 0.28;

    // Glass crystal opacity dissolves cleanly from 0.65..0.85 to 0.0 so the logo emerges onto WaveMesh
    float crystalAlpha = mix(0.68, 0.84, fres) * glassAmt * mix(1.0, 0.92, uDrop);
    if (uKeep > 0.5) crystalAlpha = max(crystalAlpha, 0.88);
    float specAlpha = clamp(max(specTotal.r, max(specTotal.g, specTotal.b)), 0.0, 1.0);

    vec3 glassPremul = trans * crystalAlpha * (1.0 - transA) + (accLogoRgb / max(wsum, vec3(1e-4))) + specTotal;
    float glassAlpha = clamp(crystalAlpha + transA * (1.0 - crystalAlpha) + specAlpha * 0.65 * glassAmt, 0.0, 1.0);

    float cov = clamp(0.5 - sd / soft, 0.0, 1.0);
    colP = vec4(
      bgRgb * (1.0 - cov * glassAlpha) + glassPremul * cov,
      clamp(bgA * (1.0 - cov * glassAlpha) + glassAlpha * cov, 0.0, 1.0)
    );
  }

  outColor = mix(plainP, colP, uPlateAlpha);
}`;

/* ------------------------------------------------------------------ *
 * Renderer
 * ------------------------------------------------------------------ */
type Frame = ReturnType<typeof frameAt>;

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader alloc");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || "shader";
      gl.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || "program";
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  gl.useProgram(prog);

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) U[info.name] = gl.getUniformLocation(prog, info.name);
  }

  const sdfTex = gl.createTexture();
  const colTex = gl.createTexture();
  gl.uniform1i(U.uSdf, 0);
  gl.uniform1i(U.uCol, 1);
  let hasLogo = false;

  const params = (filter: number) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  function setLogo(logo: LogoData) {
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sdfTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TEX, TEX, 0, gl.RED, gl.FLOAT, logo.sdf);
    params(gl.LINEAR);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, colTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, logo.canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    params(gl.LINEAR_MIPMAP_LINEAR);
    hasLogo = true;
  }

  function render(fr: Frame, w: number, h: number, tilePx: number) {
    if (!hasLogo || !gl) return;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uCenter, w / 2, h / 2);
    gl.uniform1f(U.uTile, tilePx);
    gl.uniform1f(U.uTexSize, TEX);
    gl.uniform1f(U.uBoxFrac, BOX);
    for (const k in fr) {
      const v = fr[k as keyof Frame];
      if (typeof v === "number" && U[k]) gl.uniform1f(U[k], v);
    }
    gl.uniform3fv(U.uBg, fr.uBg);
    gl.uniform3fv(U.uPlateCol, fr.uPlateCol);
    gl.uniform3fv(U.uLogoCol, fr.uLogoCol);
    gl.uniform2fv(U.uLogoOff, fr.uLogoOff);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dispose() {
    if (!gl) return;
    if (sdfTex) gl.deleteTexture(sdfTex);
    if (colTex) gl.deleteTexture(colTex);
    if (vbo) gl.deleteBuffer(vbo);
    gl.deleteProgram(prog);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  return { setLogo, render, dispose };
}

/* ------------------------------------------------------------------ *
 * Spring timeline
 * ------------------------------------------------------------------ */
const TAIL = 1.1;
const OUTRO = 0.5;
const endOf = (P: Settings) => P.present + TAIL;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const smoother = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const v = parseInt(h.slice(0, 6), 16) || 0;
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
const luminance = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function spring(t: number, response: number, damping: number) {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / response;
  if (damping >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

const reachCache = new Map<string, number>();
function timeToReach(level: number, response: number, damping: number) {
  const key = `${level}/${response}/${damping}`;
  let t = reachCache.get(key);
  if (t === undefined) {
    let lo = 0;
    let hi = 3;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (spring(mid, response, damping) < level) lo = mid;
      else hi = mid;
    }
    reachCache.set(key, (t = hi));
  }
  return t;
}

function settledViewScale(P: Settings) {
  const T = endOf(P);
  const tx = P.present;
  const zoomIn = 0.25 * spring(T, 0.7, 1) + 0.75 * smoother(0, P.glide, T);
  const settle = spring(T - 0.5, 2.4, 1);
  const exit = spring(T - tx, 0.95, 1);
  return (
    (1 + (P.startZoom - 1) * (1 - zoomIn)) *
    (1 - 0.045 * settle) *
    mix(1, P.finalScale, exit)
  );
}

function frameAt(T: number, P: Settings, outro = 0) {
  const tx = P.present;
  const keep = P.keepPlate ? 1 : 0;
  const damping = 1 - P.bounce;
  const grow = spring(T + 0.01, P.response, damping);
  const tl = timeToReach(0.85, P.response, damping) - 0.01;
  const tm = timeToReach(0.92, P.response, damping) - 0.01;
  const morph = spring(T - tm, 0.4, 1);
  const drop = 1 - smooth(0.05, 1, morph);
  const appear = smooth(0, 0.08, T);
  const drift = P.drift * spring(T - 0.3, 2.2, 1);
  const zoomIn = 0.25 * spring(T, 0.7, 1) + 0.75 * smoother(0, P.glide, T);
  const settle = spring(T - 0.5, 2.4, 1);
  const exit = spring(T - tx, 0.95, 1);
  const release = spring(T - tx - 0.05, 0.65, 1);
  const dome = 0.15 * P.bulge * (1 - smooth(0.4, 0.95, grow));
  const view =
    (1 + (P.startZoom - 1) * (1 - zoomIn)) *
    (1 - 0.045 * settle) *
    mix(1, P.finalScale, exit) *
    (1 - 0.06 * outro);
  const bandW = mix(P.bevelWidth, Math.max(P.bevelWidth, 0.4), drop);
  const plateScale =
    mix(P.startSize, 1, grow) *
    (1 + drift) *
    (1 + 0.14 * release * (1 - keep)) *
    (1 - keep * (0.03 * release + 0.06 * outro));
  const bg = hexToRgb(P.background);
  return {
    uPlateScale: plateScale,
    uShapeN: mix(2, P.corner, morph),
    uCornerN: P.corner,
    uOptics: 1 - smooth(0.55, 1, release),
    uPlateAlpha: keep ? appear * (1 - outro) : appear * (1 - smooth(0.45, 1, release)),
    uLogoHalf: P.logoScale * view,
    uLogoOff: [P.logoOffset[0] * view, P.logoOffset[1] * view] as [number, number],
    uKeep: keep,
    uSheen: P.sheen,
    uSweep: mix(-1.6, 1.6, smoother(0.9, tx - 0.1, T)),
    uLightAng: P.lightTurn * smoother(0.4, tx + 0.4, T),
    uBold: P.swell * 0.03 * (1 - zoomIn),
    uBlur: P.focus * 0.05 * (1 - smooth(0.3, 0.95, grow)) + 0.03 * outro,
    uFrost: P.focus * (1 - smooth(0.5, 0.95, grow)),
    uPinch: 0.38 * P.stretch * smooth(0.1, 0.9, morph) * smooth(0.75, 0.97, zoomIn),
    uTilt: P.tilt,
    uDome: dome,
    uDrop: drop,
    uRim: 1 + 0.8 * drop,
    uHalo: P.halo * (0.5 + 0.5 * drop) * (1 - keep * release),
    uShadow: Math.max(
      P.shadow * smooth(0.45, 0.8, grow) * (1 - smooth(0, 0.6, morph)),
      0.8 * P.shadow * keep * release
    ),
    uGhost: smooth(0, 0.03, T) * (1 - smooth(0.04, 0.08, T)),
    uRipR: 1 + 0.9 * Math.max(0, T - tl),
    uRipA: P.ripple * smooth(tl, tl + 0.06, T) * Math.exp(-Math.max(0, T - tl) / 0.6),
    uBare: (1 - keep) * smooth(tx - 0.25, tx, T) * (1 - outro),
    uReach: bandW * plateScale,
    uCornerPull: P.cornerPull,
    uStreak: P.edgeSmear,
    uWiden: P.cornerWidth,
    uSlab: 0.3 * P.opticalDepth,
    uEtaSpread: 0.06,
    uFocus: P.cornerFocus,
    uFocusK: 1.0,
    uFocusSplit: 0.056 * P.colorBleed,
    uRimLine: 0.09,
    uCornerOn: smooth(0.35, 1, morph),
    uGlow: 0.012 * P.colorBleed,
    uFaceDisp: 0.012 * P.dispersion,
    uVivid: 0.85,
    uDissolve: release,
    uDisp: P.dispersion,
    uDouble: P.doubleBevel,
    uBevelW: bandW * (1 - release),
    uSpec: P.specular,
    uIconPlate: P.iconPlate ? 1 : 0,
    uUseColor: P.originalColors ? 1 : 0,
    uLightScene: luminance(bg) > 0.5 ? 1 : 0,
    uLightGlass: luminance(P.iconPlate ? hexToRgb(P.plateColor) : bg) > 0.5 ? 1 : 0,
    uBg: bg,
    uPlateCol: hexToRgb(P.plateColor),
    uLogoCol: hexToRgb(P.logoColor),
  };
}

/* ------------------------------------------------------------------ *
 * Reusable GlassIconReveal Component
 * ------------------------------------------------------------------ */
export interface GlassIconRevealProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  logo: string;
  look?: Look;
  background?: string;
  logoColor?: string;
  plateColor?: string;
  iconPlate?: boolean;
  keepPlate?: boolean;
  originalColors?: boolean;
  tileSize?: number;
  logoScale?: number;
  finalScale?: number;
  logoOffset?: [number, number];
  loop?: boolean;
  hold?: number;
  speed?: number;
  time?: number;
  tuning?: Partial<GlassTuning>;
  label?: string;
  showReplayHint?: boolean;
}

export function GlassIconReveal({
  logo,
  look = "dark",
  background,
  logoColor,
  plateColor,
  iconPlate,
  keepPlate,
  originalColors,
  tileSize,
  logoScale,
  finalScale,
  logoOffset,
  loop = false,
  hold,
  speed = 1,
  time,
  tuning,
  label = "Algonimation logo reveal",
  showReplayHint = false,
  className,
  style,
  onClick,
  ...props
}: GlassIconRevealProps) {
  const wrapRef = React.useRef<HTMLButtonElement>(null);
  const engineRef = React.useRef<ReturnType<typeof startEngine> | null>(null);
  const [fallback, setFallback] = React.useState(false);
  const [settled, setSettled] = React.useState(false);
  const [canvasHidden, setCanvasHidden] = React.useState(false);
  const [logoBounds, setLogoBounds] = React.useState<LogoBounds | null>(null);
  const [wrapSize, setWrapSize] = React.useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [reducedMotion, setReducedMotion] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false
  );

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const tuningKey = JSON.stringify(tuning ?? {});
  const offsetKey = logoOffset ? logoOffset.join(",") : "";
  const settings = React.useMemo<Settings>(() => {
    const own = {
      background,
      logoColor,
      plateColor,
      iconPlate,
      keepPlate,
      originalColors,
      tileSize,
      logoScale,
      finalScale,
      hold,
    };
    const set: Partial<Settings> = Object.fromEntries(
      Object.entries(own).filter(([, v]) => v !== undefined)
    );
    if (offsetKey) set.logoOffset = offsetKey.split(",").map(Number) as [number, number];
    return { ...LOOKS[look], ...set, ...(JSON.parse(tuningKey) as Partial<GlassTuning>) };
  }, [
    look,
    background,
    logoColor,
    plateColor,
    iconPlate,
    keepPlate,
    originalColors,
    tileSize,
    logoScale,
    finalScale,
    hold,
    offsetKey,
    tuningKey,
  ]);

  const live = React.useRef({ settings, loop, speed, time, onSettle: () => setSettled(true) });
  live.current = { settings, loop, speed, time, onSettle: () => setSettled(true) };

  React.useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      setWrapSize((prev) =>
        prev.w === rect.width && prev.h === rect.height ? prev : { w: rect.width, h: rect.height }
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (reducedMotion) {
      setFallback(true);
      setSettled(true);
      setCanvasHidden(true);
      return;
    }

    const wrap = wrapRef.current;
    if (!wrap) return;
    const engine = startEngine(
      wrap,
      live,
      () => {
        setFallback(true);
        setCanvasHidden(true);
      },
      () => {
        setSettled(false);
        setCanvasHidden(false);
      }
    );
    if (!engine) {
      setFallback(true);
      setSettled(true);
      setCanvasHidden(true);
      return;
    }
    engineRef.current = engine;
    return () => {
      engineRef.current = null;
      engine.dispose();
    };
  }, [reducedMotion]);

  React.useEffect(() => {
    engineRef.current?.invalidate();
  }, [settings, loop, speed, time]);

  React.useEffect(() => {
    let cancelled = false;
    loadLogo(logo).then(
      (data) => {
        if (cancelled) return;
        setLogoBounds(data.bounds);
        if (!reducedMotion) {
          engineRef.current?.setLogo(data);
        }
      },
      () => {
        if (!cancelled) {
          setFallback(true);
          setSettled(true);
          setCanvasHidden(true);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [logo, reducedMotion]);

  const showSettledStatic = Boolean(
    settled && !loop && time === undefined && (fallback || logoBounds)
  );

  React.useEffect(() => {
    if (!settled || loop || time !== undefined || fallback || !logoBounds) {
      setCanvasHidden(false);
      engineRef.current?.setCanvasVisible(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setCanvasHidden(true);
      engineRef.current?.setCanvasVisible(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [settled, loop, time, fallback, logoBounds]);

  const staticUrl = React.useMemo(() => logoUrl(logo), [logo]);
  const staticBox = React.useMemo(() => {
    if (!logoBounds || wrapSize.w <= 0 || wrapSize.h <= 0) return null;
    const tile = Math.min(settings.tileSize, Math.min(wrapSize.w, wrapSize.h) / 1.18);
    const viewEnd = settledViewScale(settings);
    const targetMajorPx = settings.logoScale * viewEnd * tile;
    const { cxFrac, cyFrac, bwFrac, bhFrac, sw, sh } = logoBounds;
    const artW = sw * bwFrac;
    const artH = sh * bhFrac;
    const imgW = artW >= artH ? targetMajorPx / bwFrac : (targetMajorPx / bhFrac) * (sw / sh);
    const imgH = imgW * (sh / sw);
    const offX = (settings.logoOffset[0] * viewEnd * tile) / 2;
    const offY = -(settings.logoOffset[1] * viewEnd * tile) / 2;
    return {
      width: imgW,
      height: imgH,
      left: wrapSize.w / 2 + offX - cxFrac * imgW,
      top: wrapSize.h / 2 + offY - cyFrac * imgH,
    };
  }, [logoBounds, wrapSize, settings]);
  const fallbackWidth = Math.round((settings.tileSize * settings.logoScale * settings.finalScale) / BOX);

  return (
    <button
      ref={wrapRef}
      type="button"
      aria-label={reducedMotion ? label : `${label} (activate to replay liquid glass animation)`}
      data-settled={settled ? "true" : "false"}
      data-fallback={fallback ? "true" : "false"}
      data-canvas-hidden={canvasHidden ? "true" : "false"}
      className={cn(
        "group relative isolate block cursor-pointer overflow-visible bg-transparent select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090B] rounded-2xl",
        className
      )}
      style={style}
      onClick={(e) => {
        if (!reducedMotion) {
          setSettled(false);
          setCanvasHidden(false);
          engineRef.current?.replay();
        }
        onClick?.(e);
      }}
      {...props}
    >
      {staticUrl && (fallback || logoBounds) && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            showSettledStatic || fallback
              ? "opacity-100 transition-opacity duration-200 ease-out"
              : "opacity-0"
          )}
        >
          {settings.originalColors ? (
            staticBox ? (
              <img
                src={staticUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute max-w-none select-none block"
                style={{
                  left: `${staticBox.left}px`,
                  top: `${staticBox.top}px`,
                  width: `${staticBox.width}px`,
                  height: `${staticBox.height}px`,
                }}
                draggable={false}
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center p-2">
                <img
                  src={staticUrl}
                  alt=""
                  aria-hidden="true"
                  className="object-contain max-w-[94%] max-h-[90%] select-none"
                  style={{ width: fallbackWidth }}
                  draggable={false}
                />
              </span>
            )
          ) : (
            <span className="absolute inset-0 flex items-center justify-center p-2">
              <span
                aria-hidden="true"
                className="block max-w-[94%] max-h-[90%]"
                style={{
                  width: fallbackWidth,
                  aspectRatio: "1024 / 864",
                  backgroundColor: settings.logoColor,
                  maskImage: `url("${staticUrl}")`,
                  WebkitMaskImage: `url("${staticUrl}")`,
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                  maskPosition: "center",
                  WebkitMaskPosition: "center",
                }}
              />
            </span>
          )}
        </span>
      )}

      {showReplayHint && !reducedMotion && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium tracking-[0.14em] uppercase transition-opacity duration-500",
            settled ? "text-[#B4B7BE]/75 opacity-100 group-hover:text-[#F5F5F7]" : "opacity-0"
          )}
        >
          Click to replay
        </span>
      )}
    </button>
  );
}

function startEngine(
  wrap: HTMLElement,
  live: React.MutableRefObject<{
    settings: Settings;
    loop: boolean;
    speed: number;
    time?: number;
    onSettle: () => void;
  }>,
  onFatalFallback: () => void,
  onReplayStart: () => void
) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
  wrap.prepend(canvas);

  let renderer: ReturnType<typeof createRenderer> = null;
  try {
    renderer = createRenderer(canvas);
  } catch {
    renderer = null;
  }
  if (!renderer) {
    canvas.remove();
    return null;
  }

  let logo: LogoData | null = null;
  let time = 0;
  let playing = true;
  let hasNotifiedSettle = false;
  let pauseLeft = 0;
  let outro = 0;
  let dirty = true;
  let visible = false;
  let tabVisible = typeof document !== "undefined" ? document.visibilityState !== "hidden" : true;
  let lost = false;
  let raf = 0;
  let last = 0;

  function tick(now: number) {
    raf = 0;
    const rawDt = (now - last) / 1000;
    const dt = rawDt > 0 ? Math.min(0.25, rawDt) : 0;
    last = now;
    const { settings: P, loop, speed, time: fixed, onSettle } = live.current;
    const end = endOf(P);

    if (fixed !== undefined) {
      playing = false;
      time = fixed;
      outro = clamp01((fixed - end - Math.max(0.05, P.hold)) / OUTRO);
      dirty = true;
    } else if (playing && logo) {
      if (pauseLeft > 0) {
        pauseLeft -= dt;
        const was = outro;
        outro = clamp01(1 - pauseLeft / OUTRO);
        if (pauseLeft <= 0) {
          pauseLeft = 0;
          outro = 0;
          time = 0;
          hasNotifiedSettle = false;
        }
        if (outro !== was || time === 0) dirty = true;
      } else {
        time += dt * speed;
        if (time >= end) {
          time = end;
          if (!hasNotifiedSettle) {
            hasNotifiedSettle = true;
            onSettle();
          }
          if (loop) {
            pauseLeft = Math.max(0.05, P.hold) + OUTRO;
          } else {
            playing = false;
          }
        }
        dirty = true;
      }
    }

    if (dirty && logo && renderer && !lost) {
      const cw = canvas.clientWidth || wrap.clientWidth;
      const ch = canvas.clientHeight || wrap.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, cw < 640 ? 1.5 : 2);
      const w = Math.max(1, Math.round(cw * dpr));
      const h = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // Allow desktop tileSize (e.g. 360px) while ensuring halo + glass squircle always fit comfortably
      const tile = Math.min(P.tileSize, Math.min(cw, ch) / 1.18);
      renderer.render(frameAt(Math.min(time, end), P, outro), w, h, tile * dpr);
      dirty = false;
    }

    if (visible && tabVisible && playing && logo && !lost) {
      raf = requestAnimationFrame(tick);
    }
  }

  function kick() {
    if (raf || !visible || !tabVisible || lost) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { threshold: 0.08 }
  );
  io.observe(wrap);

  const ro = new ResizeObserver(() => {
    dirty = true;
    kick();
  });
  ro.observe(wrap);

  const onVisibilityChange = () => {
    tabVisible = document.visibilityState !== "hidden";
    if (tabVisible && playing) kick();
    else if (!tabVisible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    onFatalFallback();
  };

  const onRestored = () => {
    lost = false;
    try {
      renderer = createRenderer(canvas);
      if (renderer && logo) renderer.setLogo(logo);
      dirty = true;
      kick();
    } catch {
      onFatalFallback();
    }
  };

  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  return {
    setLogo(data: LogoData) {
      logo = data;
      try {
        renderer?.setLogo(data);
      } catch {
        onFatalFallback();
        return;
      }
      time = 0;
      playing = true;
      hasNotifiedSettle = false;
      pauseLeft = 0;
      outro = 0;
      dirty = true;
      kick();
    },
    replay() {
      canvas.style.opacity = "1";
      time = 0;
      playing = true;
      hasNotifiedSettle = false;
      pauseLeft = 0;
      outro = 0;
      dirty = true;
      onReplayStart();
      kick();
    },
    setCanvasVisible(show: boolean) {
      canvas.style.opacity = show ? "1" : "0";
    },
    invalidate() {
      dirty = true;
      kick();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      renderer?.dispose();
      canvas.remove();
    },
  };
}

/* ------------------------------------------------------------------ *
 * AlgonimationGlassReveal
 * ------------------------------------------------------------------ */
export const ALGONIMATION_GLASS_LOGO = "/algonimation-logo.png";

export type AlgonimationGlassRevealProps = Omit<GlassIconRevealProps, "logo">;

/** Monochromatic metallic silver Algonimation logo reveal with optical liquid glass refraction. */
export function AlgonimationGlassReveal({
  tuning,
  className,
  ...props
}: AlgonimationGlassRevealProps) {
  return (
    <GlassIconReveal
      logo={ALGONIMATION_GLASS_LOGO}
      label="Algonimation"
      look="dark"
      background="#08090B"
      logoColor="#D9DCE1"
      plateColor="#101114"
      originalColors={true}
      iconPlate={false}
      keepPlate={false}
      tileSize={360}
      logoScale={0.85}
      finalScale={1.15}
      logoOffset={[0, 0]}
      loop={false}
      hold={3}
      speed={1}
      showReplayHint={true}
      className={cn("w-full max-w-[460px] aspect-square min-h-[300px] sm:min-h-[380px]", className)}
      {...props}
      tuning={{
        opticalDepth: 1.1,
        dispersion: 0,
        colorBleed: 0,
        doubleBevel: 1,
        bevelWidth: 0.18,
        corner: 5,
        cornerPull: 1.4,
        edgeSmear: 1.2,
        specular: 1,
        halo: 0.35,
        shadow: 0.3,
        ripple: 0.5,
        bounce: 0,
        response: 0.42,
        startSize: 0.2,
        startZoom: 1.8,
        glide: 2.3,
        present: 2.4,
        drift: 0.05,
        sheen: 0.8,
        lightTurn: 0.9,
        ...tuning,
      }}
    />
  );
}

export default AlgonimationGlassReveal;
