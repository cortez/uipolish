// Dual-Harmonic Traveling Fluid SDF + Surface-Anchored Chladni Wave + Marching Squares
// C1 Smoothed Quadratic-Spline Contour Engine driving 3 realistic UI layouts
// proportioned for the left half of the split app shell:
//   Act I   (0 -> 1): Minimal SaaS Analytics Dashboard
//   Act II  (2 -> 3): Editorial Product Landing Page
//   Act III (4 -> 5): 3-Pane AI IDE / Design Studio
//
// All 14 planes are strictly distinct with zero overlaps across desktop and mobile sizes.

export type BoxPrim = {
  cx: number;
  cy: number;
  hx: number;
  hy: number;
  r: number;
  /** 0..0.24 spatial cascade delay across architectural zones */
  delay: number;
};

export const BLOCK_COUNT = 14;

const NX = 248;
const NY = 148;
const COLS = NX + 1;
const ROWS = NY + 1;
const H_EDGE_COUNT = NX * (NY + 1);
const V_EDGE_COUNT = (NX + 1) * NY;
const TOTAL_EDGES = H_EDGE_COUNT + V_EDGE_COUNT;

function box(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  delay = 0,
): BoxPrim {
  const sw = Math.max(16, w);
  const sh = Math.max(16, h);
  const hx = sw * 0.5;
  const hy = sh * 0.5;
  return {
    cx: x + hx,
    cy: y + hy,
    hx,
    hy,
    r: Math.max(2, Math.min(r, hx, hy)),
    delay,
  };
}

/** Exact analytical SVG path for crisp, subpixel-accurate resting rectangles. */
export function renderExactBoxesPath(boxes: readonly BoxPrim[]): string {
  const parts: string[] = [];
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    const x0 = b.cx - b.hx;
    const y0 = b.cy - b.hy;
    const x1 = b.cx + b.hx;
    const y1 = b.cy + b.hy;
    const r = Math.max(0, Math.min(b.r, b.hx, b.hy));
    const rf = r.toFixed(2);
    parts.push(
      `M${(x0 + r).toFixed(2)} ${y0.toFixed(2)}` +
        `H${(x1 - r).toFixed(2)}` +
        `A${rf} ${rf} 0 0 1 ${x1.toFixed(2)} ${(y0 + r).toFixed(2)}` +
        `V${(y1 - r).toFixed(2)}` +
        `A${rf} ${rf} 0 0 1 ${(x1 - r).toFixed(2)} ${y1.toFixed(2)}` +
        `H${(x0 + r).toFixed(2)}` +
        `A${rf} ${rf} 0 0 1 ${x0.toFixed(2)} ${(y1 - r).toFixed(2)}` +
        `V${(y0 + r).toFixed(2)}` +
        `A${rf} ${rf} 0 0 1 ${(x0 + r).toFixed(2)} ${y0.toFixed(2)}Z`,
    );
  }
  return parts.join("");
}

function sdRoundBox(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hx: number,
  hy: number,
  r: number,
): number {
  const qx = Math.abs(px - cx) - (hx - r);
  const qy = Math.abs(py - cy) - (hy - r);
  const ox = qx > 0 ? qx : 0;
  const oy = qy > 0 ? qy : 0;
  const outside = Math.hypot(ox, oy);
  const inside = qx > qy ? (qx < 0 ? qx : 0) : qy < 0 ? qy : 0;
  return outside + inside - r;
}

function sminQuad(a: number, b: number, k: number): number {
  if (k <= 0.001) return a < b ? a : b;
  const diff = Math.abs(a - b);
  if (diff >= k) return a < b ? a : b;
  const h = (k - diff) / k;
  return (a < b ? a : b) - h * h * k * 0.25;
}

export function buildSceneBoxes(
  step: number,
  W: number,
  H: number,
): BoxPrim[] {
  const compact = W < 760;
  const pad = compact ? 16 : 24;
  const g = compact ? 10 : 16;
  const innerW = Math.max(240, W - pad * 2);
  const innerH = Math.max(260, H - pad * 2);

  // ============================================================================
  // ACT I: MINIMAL SAAS ANALYTICS DASHBOARD (0 = Rough -> 1 = Polished)
  // ============================================================================
  if (step === 0 || step === 1) {
    const rough = step === 0;
    const sideW = compact
      ? Math.round(innerW * 0.22)
      : Math.min(228, Math.max(184, Math.round(innerW * 0.165)));
    const mainX = pad + sideW + g;
    const mainW = W - pad - mainX;

    const navH = compact ? 30 : 34;
    const sideNavY = pad + navH + g;
    const sideNavH = Math.max(100, innerH - navH - g);

    const searchW = compact
      ? Math.round((mainW - navH - g * 2) * 0.58)
      : Math.min(300, Math.max(180, Math.round(mainW * 0.28)));
    const ctaW = compact
      ? Math.max(56, mainW - searchW - navH - g * 2)
      : 112;

    const kpiY = pad + navH + g;
    const kpiH = Math.min(88, Math.max(52, Math.round(innerH * 0.13)));
    const kpiW = (mainW - g * 2) / 3;

    const footH = compact ? 28 : 32;
    const footY = H - pad - footH;
    const remY = kpiY + kpiH + g;
    const remH = Math.max(140, footY - g - remY);

    const midH = Math.round((remH - g) * 0.62);
    const botY = remY + midH + g;
    const tableH = Math.max(56, remH - midH - g);

    const chartW = Math.round((mainW - g) * 0.64);
    const railX = mainX + chartW + g;
    const railW = mainW - g - chartW;
    const railTopH = Math.round((midH - g) * 0.52);
    const railBotY = remY + railTopH + g;
    const railBotH = Math.max(44, midH - g - railTopH);

    return [
      // B0..B1: Sidebar (Workspace Switcher + Nav Rail)
      rough ? box(pad - 3, pad + 3, sideW - 4, navH - 6, 5, 0.0) : box(pad, pad, sideW, navH, 10, 0.0),
      rough ? box(pad - 3, sideNavY + 5, sideW - 3, sideNavH - 10, 6, 0.02) : box(pad, sideNavY, sideW, sideNavH, 14, 0.02),

      // B2..B4: Top Bar (Search, CTA, Circular Avatar)
      rough ? box(mainX - 3, pad - 2, searchW + 6, navH + 4, 18, 0.03) : box(mainX, pad, searchW, navH, 10, 0.03),
      rough ? box(W - pad - navH - g - ctaW - 3, pad + 4, ctaW + 3, navH - 6, 5, 0.05) : box(W - pad - navH - g - ctaW, pad, ctaW, navH, 10, 0.05),
      rough ? box(W - pad - navH - 2, pad + 2, navH, navH - 4, 7, 0.06) : box(W - pad - navH, pad, navH, navH, navH * 0.5, 0.06),

      // B5..B7: 3 Equal KPI Cards
      ...[0, 1, 2].map((i) =>
        rough
          ? box(
              mainX + i * (kpiW + g) + (i === 1 ? 4 : -3),
              kpiY + (i % 2 === 0 ? 5 : -4),
              kpiW - 4,
              kpiH + (i % 2 === 0 ? -8 : 5),
              i % 2 === 0 ? 5 : 20,
              0.07 + i * 0.015,
            )
          : box(mainX + i * (kpiW + g), kpiY, kpiW, kpiH, 12, 0.07 + i * 0.015),
      ),

      // B8..B10: Primary Chart + Right Inspector Rail (2 cards)
      rough ? box(mainX - 3, remY + 5, chartW - 5, midH - 9, 6, 0.11) : box(mainX, remY, chartW, midH, 14, 0.11),
      rough ? box(railX + 4, remY - 3, railW - 5, railTopH + 4, 20, 0.13) : box(railX, remY, railW, railTopH, 12, 0.13),
      rough ? box(railX + 2, railBotY + 4, railW - 3, railBotH - 6, 5, 0.15) : box(railX, railBotY, railW, railBotH, 12, 0.15),

      // B11..B13: Data Table, Summary Card, Footer Bar
      rough ? box(mainX - 3, botY + 5, chartW - 5, tableH - 8, 6, 0.17) : box(mainX, botY, chartW, tableH, 14, 0.17),
      rough ? box(railX + 4, botY + 2, railW - 5, tableH - 5, 20, 0.19) : box(railX, botY, railW, tableH, 12, 0.19),
      rough ? box(mainX + 3, footY + 3, mainW - 6, footH - 6, 5, 0.21) : box(mainX, footY, mainW, footH, 10, 0.21),
    ];
  }

  // ============================================================================
  // ACT II: EDITORIAL PRODUCT LANDING PAGE (2 = Rough -> 3 = Polished)
  // ============================================================================
  if (step === 2 || step === 3) {
    const rough = step === 2;
    const cx = W * 0.5;
    const navH = compact ? 28 : 34;

    const heroY = pad + navH + Math.round(innerH * 0.045);
    const eyeH = 18;
    const h1H = compact ? 26 : 30;
    const ctaH = compact ? 28 : 32;
    const heroW = compact ? Math.round(innerW * 0.72) : Math.min(540, Math.round(innerW * 0.46));
    const h1Y = heroY + eyeH + 10;
    const ctaY = h1Y + h1H + 14;

    const showY = ctaY + ctaH + Math.round(innerH * 0.045);
    const footH = compact ? 26 : 32;
    const footY = H - pad - footH;
    const availBelow = Math.max(150, footY - g - showY);

    const showH = Math.round((availBelow - g) * 0.56);
    const wingW = Math.round((innerW - g * 2) * 0.21);
    const centerShowW = innerW - wingW * 2 - g * 2;

    const bentoY = showY + showH + g;
    const bentoH = Math.max(56, footY - g - bentoY);
    const b1W = Math.round((innerW - g * 2) * 0.42);
    const b2W = Math.round((innerW - g * 2) * 0.33);
    const b3W = innerW - g * 2 - b1W - b2W;

    const brandW = compact ? Math.round(innerW * 0.18) : 98;
    const navPillW = compact ? Math.round(innerW * 0.36) : 316;
    const navCtaW = compact ? Math.round(innerW * 0.2) : 112;
    const ctaBtnW = compact ? Math.min(112, Math.round(innerW * 0.24)) : 116;

    return [
      // B0..B2: Navbar (Brand, Floating Pill Nav, Pill CTA)
      rough ? box(pad - 3, pad + 3, brandW - 4, navH - 6, 5, 0.0) : box(pad, pad, brandW, navH, 10, 0.0),
      rough ? box(cx - navPillW * 0.46, pad - 2, navPillW + 8, navH + 4, 6, 0.02) : box(cx - navPillW * 0.5, pad, navPillW, navH, navH * 0.5, 0.02),
      rough ? box(W - pad - navCtaW - 2, pad + 3, navCtaW, navH - 5, 5, 0.04) : box(W - pad - navCtaW, pad, navCtaW, navH, navH * 0.5, 0.04),

      // B3..B6: Centered Editorial Hero (Eyebrow, Headline Bar, Twin Pill CTAs)
      rough ? box(cx - 42, heroY - 2, 96, eyeH, 4, 0.06) : box(cx - 48, heroY, 96, eyeH, 9, 0.06),
      rough ? box(cx - heroW * 0.52, h1Y - 2, heroW + 8, h1H + 4, 16, 0.08) : box(cx - heroW * 0.5, h1Y, heroW, h1H, 10, 0.08),
      rough ? box(cx - ctaBtnW - 8, ctaY - 2, ctaBtnW + 2, ctaH + 4, 5, 0.1) : box(cx - ctaBtnW - 5, ctaY, ctaBtnW, ctaH, ctaH * 0.5, 0.1),
      rough ? box(cx + 8, ctaY + 3, ctaBtnW - 6, ctaH - 6, 12, 0.11) : box(cx + 5, ctaY, ctaBtnW, ctaH, ctaH * 0.5, 0.11),

      // B7..B9: Centerpiece Product Stage + Editorial Flanks
      rough ? box(pad - 3, showY + 5, wingW - 4, showH - 10, 5, 0.13) : box(pad, showY, wingW, showH, 14, 0.13),
      rough ? box(pad + wingW + g + 3, showY - 3, centerShowW - 6, showH + 4, 22, 0.14) : box(pad + wingW + g, showY, centerShowW, showH, 16, 0.14),
      rough ? box(W - pad - wingW + 4, showY + 5, wingW - 4, showH - 8, 5, 0.15) : box(W - pad - wingW, showY, wingW, showH, 14, 0.15),

      // B10..B12: 3-Column Asymmetric Bento Grid
      rough ? box(pad - 3, bentoY + 4, b1W - 4, bentoH - 8, 5, 0.17) : box(pad, bentoY, b1W, bentoH, 14, 0.17),
      rough ? box(pad + b1W + g + 3, bentoY - 2, b2W - 5, bentoH + 3, 20, 0.18) : box(pad + b1W + g, bentoY, b2W, bentoH, 14, 0.18),
      rough ? box(pad + b1W + b2W + g * 2 + 3, bentoY + 4, b3W - 4, bentoH - 7, 5, 0.19) : box(pad + b1W + b2W + g * 2, bentoY, b3W, bentoH, 14, 0.19),

      // B13: Full-Width Footer Bar
      rough ? box(pad - 2, footY + 3, innerW + 2, footH - 5, 5, 0.21) : box(pad, footY, innerW, footH, 10, 0.21),
    ];
  }

  // ============================================================================
  // ACT III: 3-PANE AI IDE / DESIGN STUDIO (4 = Rough -> 5 = Polished)
  // ============================================================================
  const rough = step === 4;
  const railW = compact ? 32 : 48;
  const expX = pad + railW + (compact ? g : 12);
  const expW = compact
    ? Math.round(innerW * 0.2)
    : Math.min(204, Math.max(160, Math.round(innerW * 0.15)));
  const workX = expX + expW + g;
  const workW = W - pad - workX;

  const tabH = compact ? 30 : 34;
  const tabGap = compact ? 6 : 8;
  const availTopW = workW - tabH - tabGap * 4;
  const tab1W = Math.round(availTopW * 0.25);
  const tab2W = Math.round(availTopW * 0.25);
  const runW = Math.round(availTopW * 0.24);
  const cmdW = Math.max(24, availTopW - tab1W - tab2W - runW);
  const tab2X = workX + tab1W + tabGap;
  const cmdX = tab2X + tab2W + tabGap;
  const runX = cmdX + cmdW + tabGap;

  const bodyY = pad + tabH + g;
  const compH = compact ? 34 : 38;
  const compY = H - pad - compH;
  const bodyH = Math.max(150, compY - g - bodyY);

  const codeW = Math.round((workW - g) * 0.52);
  const prevX = workX + codeW + g;
  const prevW = workW - g - codeW;

  const codeMainH = Math.round((bodyH - g) * 0.64);
  const diffY = bodyY + codeMainH + g;
  const diffH = Math.max(52, bodyH - g - codeMainH);

  const inspH = Math.round((bodyH - g) * 0.32);
  const prevH = Math.max(96, bodyH - g - inspH);
  const inspY = bodyY + prevH + g;
  const twinInspW = (prevW - g) * 0.5;

  return [
    // B0..B1: Icon Rail + Explorer Sidebar
    rough ? box(pad - 3, pad + 3, railW - 3, innerH - 6, 5, 0.0) : box(pad, pad, railW, innerH, 10, 0.0),
    rough ? box(expX - 2, pad + 4, expW + 2, innerH - 8, 18, 0.02) : box(expX, pad, expW, innerH, 14, 0.02),

    // B2..B6: Top Tabs, Command Pill, Run CTA, Avatar
    rough ? box(workX - 2, pad - 2, tab1W + 3, tabH + 4, 18, 0.03) : box(workX, pad, tab1W, tabH, 10, 0.03),
    rough ? box(tab2X + 2, pad + 3, tab2W - 3, tabH - 6, 5, 0.04) : box(tab2X, pad, tab2W, tabH, 10, 0.04),
    rough ? box(cmdX + 2, pad + 3, cmdW - 3, tabH - 6, 5, 0.06) : box(cmdX, pad, cmdW, tabH, 10, 0.06),
    rough ? box(runX - 2, pad + 3, runW + 2, tabH - 6, 5, 0.07) : box(runX, pad, runW, tabH, 10, 0.07),
    rough ? box(W - pad - tabH - 2, pad + 2, tabH, tabH - 4, 7, 0.08) : box(W - pad - tabH, pad, tabH, tabH, tabH * 0.5, 0.08),

    // B7..B8: Code Editor + Towering Live Preview
    rough ? box(workX - 3, bodyY + 5, codeW - 3, codeMainH - 9, 6, 0.1) : box(workX, bodyY, codeW, codeMainH, 14, 0.1),
    rough ? box(prevX + 4, bodyY - 3, prevW - 5, prevH + 4, 20, 0.12) : box(prevX, bodyY, prevW, prevH, 14, 0.12),

    // B9..B11: Diff Drawer + Twin Right Inspector Cards
    rough ? box(workX - 2, diffY + 4, codeW + 2, diffH - 7, 18, 0.15) : box(workX, diffY, codeW, diffH, 14, 0.15),
    rough ? box(prevX + 2, inspY + 4, twinInspW - 3, inspH - 7, 5, 0.17) : box(prevX, inspY, twinInspW, inspH, 12, 0.17),
    rough ? box(prevX + twinInspW + g + 3, inspY + 2, twinInspW - 3, inspH - 4, 18, 0.18) : box(prevX + twinInspW + g, inspY, twinInspW, inspH, 12, 0.18),

    // B12..B13: Prompt Composer + Square Send Button
    rough ? box(workX - 2, compY - 2, workW - compH - g - 3, compH + 3, 5, 0.2) : box(workX, compY, workW - compH - g, compH, 12, 0.2),
    rough ? box(W - pad - compH + 2, compY + 3, compH, compH - 6, 16, 0.21) : box(W - pad - compH, compY, compH, compH, 12, 0.21),
  ];
}

export type FrameParams = {
  W: number;
  H: number;
  boxesA: readonly BoxPrim[];
  boxesB: readonly BoxPrim[] | null;
  /** Smooth-min radius in pixels for organic liquid fusion */
  kSmin: number;
  /** Temporary corner-rounding boost in pixels so underlying boxes never kink fluid lobes */
  rBoost: number;
  /** 0..1 scene potential blend under the organic wave */
  morphBlend: number;
  /** 0..0.90 dual-harmonic Chladni wave weight */
  waveWeight: number;
  /** 0, 1, or 2 — selects harmonic phase per layout transformation */
  waveAct: number;
  /** Smoothly eased phase glide */
  waveDrift: number;
  /** 0..1 spatial traveling sweep spread across the diagonal */
  sweepSpread?: number;
};

function fastTanh(x: number): number {
  if (x <= -3) return -1;
  if (x >= 3) return 1;
  const x2 = x * x;
  return (x * (27 + x2)) / (27 + 9 * x2);
}

function evalBoxesSDF(
  px: number,
  py: number,
  boxes: readonly BoxPrim[],
  k: number,
  rBoost: number,
): number {
  const b0 = boxes[0];
  const r0 = rBoost > 0 ? Math.min(b0.r + rBoost, b0.hx, b0.hy) : b0.r;
  let d = sdRoundBox(px, py, b0.cx, b0.cy, b0.hx, b0.hy, r0);

  if (k <= 0.001) {
    for (let i = 1; i < BLOCK_COUNT; i++) {
      const b = boxes[i];
      const dx = Math.abs(px - b.cx) - b.hx;
      const dy = Math.abs(py - b.cy) - b.hy;
      if (dx > d || dy > d) continue;
      const ri = rBoost > 0 ? Math.min(b.r + rBoost, b.hx, b.hy) : b.r;
      const di = sdRoundBox(px, py, b.cx, b.cy, b.hx, b.hy, ri);
      if (di < d) d = di;
    }
    return d;
  }

  for (let i = 1; i < BLOCK_COUNT; i++) {
    const b = boxes[i];
    const limit = d + k;
    const dx = Math.abs(px - b.cx) - b.hx;
    const dy = Math.abs(py - b.cy) - b.hy;
    if (dx > limit || dy > limit) continue;
    const ri = rBoost > 0 ? Math.min(b.r + rBoost, b.hx, b.hy) : b.r;
    const di = sdRoundBox(px, py, b.cx, b.cy, b.hx, b.hy, ri);
    d = sminQuad(d, di, k);
  }
  return d;
}

// Primary + secondary organic harmonic phases per act (breaks checkerboard symmetry into silk currents)
const ACT_PHASES: readonly [number, number, number, number][] = [
  [0.42, 0.88, 0.96, 1.15],
  [1.52, 0.28, 1.06, 2.45],
  [2.38, 1.32, 0.92, 0.65],
];

export class FullViewportContourEngine {
  private readonly grid = new Float32Array(COLS * ROWS);
  private readonly cosMX = new Float32Array(COLS);
  private readonly cosNX = new Float32Array(COLS);
  private readonly cosNY = new Float32Array(ROWS);
  private readonly cosMY = new Float32Array(ROWS);
  private readonly sinPX = new Float32Array(COLS);
  private readonly cosQY = new Float32Array(ROWS);
  private readonly cosPX = new Float32Array(COLS);
  private readonly sinQY = new Float32Array(ROWS);

  private readonly edgeX = new Float32Array(TOTAL_EDGES);
  private readonly edgeY = new Float32Array(TOTAL_EDGES);
  private readonly nextEdge = new Int32Array(TOTAL_EDGES).fill(-1);
  private readonly prevEdge = new Int32Array(TOTAL_EDGES).fill(-1);
  private readonly visited = new Uint8Array(TOTAL_EDGES);
  private readonly activeEdges = new Int32Array(TOTAL_EDGES);
  private activeCount = 0;

  private readonly loopX = new Float32Array(4096);
  private readonly loopY = new Float32Array(4096);
  private readonly smoothX = new Float32Array(4096);
  private readonly smoothY = new Float32Array(4096);

  renderPath(params: FrameParams): string {
    const {
      W,
      H,
      boxesA,
      boxesB,
      kSmin,
      rBoost,
      morphBlend,
      waveWeight,
      waveAct,
      waveDrift,
      sweepSpread = 0,
    } = params;

    const dx = W / NX;
    const dy = H / NY;
    const compact = W < 760;
    const pad = compact ? 16 : 24;
    const invSigmaOut = 1 / (compact ? 44 : 68);
    const invSigmaIn = 1 / (compact ? 14 : 22);

    const frameCx = W * 0.5;
    const frameCy = H * 0.5;
    const frameHx = W * 0.5 - pad;
    const frameHy = H * 0.5 - pad;

    const hasWave = waveWeight > 0.001;
    const hasDualScene = boxesB !== null && morphBlend > 0.0005;
    const hasSweep = hasDualScene && sweepSpread > 0.001;

    let waveGain = 0.74;
    let alpha = 1;

    if (hasWave) {
      const [phiX, phiY, a, phi2] = ACT_PHASES[waveAct % 3];
      alpha = a;
      waveGain = 1.36 / (1 + alpha + 0.34);
      const lobeScale = compact ? 240 : 410;
      const m = Math.max(1.55, W / lobeScale);
      const n = Math.max(1.3, H / lobeScale);
      const p = m * 0.62;
      const q = n * 0.74;

      for (let i = 0; i <= NX; i++) {
        const xNorm = i / NX;
        this.cosMX[i] = Math.cos(Math.PI * m * xNorm + phiX + waveDrift);
        this.cosNX[i] = Math.cos(Math.PI * n * xNorm - phiY + waveDrift * 0.84);
        const angX = Math.PI * p * xNorm + phi2 + waveDrift * 1.12;
        this.sinPX[i] = Math.sin(angX);
        this.cosPX[i] = Math.cos(angX);
      }
      for (let j = 0; j <= NY; j++) {
        const yNorm = j / NY;
        this.cosNY[j] = Math.cos(Math.PI * n * yNorm + phiY - waveDrift * 0.72);
        this.cosMY[j] = Math.cos(Math.PI * m * yNorm - phiX - waveDrift * 0.64);
        const angY = Math.PI * q * yNorm - phi2 * 0.7 - waveDrift * 0.92;
        this.cosQY[j] = Math.cos(angY);
        this.sinQY[j] = Math.sin(angY);
      }
    }

    const grid = this.grid;
    const meniscusK = 0.62 * waveWeight;
    const invNX = 1 / NX;
    const invNY = 1 / NY;

    // 1. Evaluate 2D implicit surface across (NX+1) x (NY+1)
    for (let j = 0; j <= NY; j++) {
      const py = j * dy;
      const yNorm = j * invNY;
      const rowOffset = j * COLS;

      if (j === 0 || j === NY) {
        for (let i = 0; i <= NX; i++) {
          grid[rowOffset + i] = 1.5;
        }
        continue;
      }

      const cNY = hasWave ? this.cosNY[j] : 0;
      const cMY = hasWave ? this.cosMY[j] : 0;
      const cQY = hasWave ? this.cosQY[j] : 0;
      const sQY = hasWave ? this.sinQY[j] : 0;

      for (let i = 0; i <= NX; i++) {
        if (i === 0 || i === NX) {
          grid[rowOffset + i] = 1.5;
          continue;
        }

        const px = i * dx;
        const dA = evalBoxesSDF(px, py, boxesA, kSmin, rBoost);
        if (!hasWave && !hasDualScene) {
          grid[rowOffset + i] = dA;
          continue;
        }

        const normA = dA < 0 ? dA * invSigmaIn : dA * invSigmaOut;
        let val: number;
        if (hasDualScene && boxesB !== null) {
          const dB = evalBoxesSDF(px, py, boxesB, kSmin, rBoost);
          const normB = dB < 0 ? dB * invSigmaIn : dB * invSigmaOut;
          let localBlend = morphBlend;
          if (hasSweep) {
            const diag = 0.56 * (i * invNX) + 0.44 * yNorm - 0.5;
            const shifted = morphBlend - diag * sweepSpread;
            localBlend = shifted <= 0 ? 0 : shifted >= 1 ? 1 : shifted;
            localBlend = localBlend * localBlend * (3 - 2 * localBlend);
          }
          val = (1 - localBlend) * fastTanh(normA) + localBlend * fastTanh(normB);
        } else {
          val = fastTanh(normA);
        }

        if (hasWave) {
          const primary = this.cosMX[i] * cNY + alpha * this.cosNX[i] * cMY;
          const diagonal = this.sinPX[i] * cQY + this.cosPX[i] * sQY;
          const psi = (primary + 0.34 * diagonal) * waveGain - 0.03;
          val = (1 - waveWeight) * val + waveWeight * psi;

          const dFrame = -sdRoundBox(
            px,
            py,
            frameCx,
            frameCy,
            frameHx,
            frameHy,
            18,
          );
          const boundVal = fastTanh(-dFrame * invSigmaOut);
          val = -sminQuad(-val, -boundVal, meniscusK);
        }

        grid[rowOffset + i] = val;
      }
    }

    // 2. Clear previous frame's active edges in O(K)
    const nextEdge = this.nextEdge;
    const prevEdge = this.prevEdge;
    const visited = this.visited;
    const activeEdges = this.activeEdges;
    for (let k = 0; k < this.activeCount; k++) {
      const e = activeEdges[k];
      nextEdge[e] = -1;
      prevEdge[e] = -1;
      visited[e] = 0;
    }
    this.activeCount = 0;

    const edgeX = this.edgeX;
    const edgeY = this.edgeY;

    const link = (fromE: number, toE: number) => {
      if (nextEdge[fromE] === -1 && prevEdge[fromE] === -1) {
        activeEdges[this.activeCount++] = fromE;
      }
      if (nextEdge[toE] === -1 && prevEdge[toE] === -1) {
        activeEdges[this.activeCount++] = toE;
      }
      nextEdge[fromE] = toE;
      prevEdge[toE] = fromE;
    };

    // 3. Directed Marching Squares pass over NX x NY cells
    for (let j = 0; j < NY; j++) {
      const y0 = j * dy;
      const y1 = y0 + dy;
      const r0 = j * COLS;
      const r1 = r0 + COLS;
      const hTopBase = j * NX;
      const hBotBase = (j + 1) * NX;
      const vBase = H_EDGE_COUNT + j * COLS;

      for (let i = 0; i < NX; i++) {
        const v0 = grid[r0 + i];
        const v1 = grid[r0 + i + 1];
        const v2 = grid[r1 + i + 1];
        const v3 = grid[r1 + i];

        const mask =
          (v0 < 0 ? 1 : 0) |
          (v1 < 0 ? 2 : 0) |
          (v2 < 0 ? 4 : 0) |
          (v3 < 0 ? 8 : 0);

        if (mask === 0 || mask === 15) continue;

        const x0 = i * dx;
        const eT = hTopBase + i;
        const eR = vBase + i + 1;
        const eB = hBotBase + i;
        const eL = vBase + i;

        if ((mask & 1) !== ((mask >> 1) & 1)) {
          const denom = v0 - v1;
          const t = denom === 0 ? 0.5 : v0 / denom;
          edgeX[eT] = x0 + t * dx;
          edgeY[eT] = y0;
        }
        if (((mask >> 1) & 1) !== ((mask >> 2) & 1)) {
          const denom = v1 - v2;
          const t = denom === 0 ? 0.5 : v1 / denom;
          edgeX[eR] = x0 + dx;
          edgeY[eR] = y0 + t * dy;
        }
        if (((mask >> 2) & 1) !== ((mask >> 3) & 1)) {
          const denom = v3 - v2;
          const t = denom === 0 ? 0.5 : v3 / denom;
          edgeX[eB] = x0 + t * dx;
          edgeY[eB] = y1;
        }
        if (((mask >> 3) & 1) !== (mask & 1)) {
          const denom = v0 - v3;
          const t = denom === 0 ? 0.5 : v0 / denom;
          edgeX[eL] = x0;
          edgeY[eL] = y0 + t * dy;
        }

        switch (mask) {
          case 1:
            link(eT, eL);
            break;
          case 2:
            link(eR, eT);
            break;
          case 3:
            link(eR, eL);
            break;
          case 4:
            link(eB, eR);
            break;
          case 5: {
            const vc = 0.25 * (v0 + v1 + v2 + v3);
            if (vc < 0) {
              link(eT, eR);
              link(eB, eL);
            } else {
              link(eT, eL);
              link(eB, eR);
            }
            break;
          }
          case 6:
            link(eB, eT);
            break;
          case 7:
            link(eB, eL);
            break;
          case 8:
            link(eL, eB);
            break;
          case 9:
            link(eT, eB);
            break;
          case 10: {
            const vc = 0.25 * (v0 + v1 + v2 + v3);
            if (vc < 0) {
              link(eR, eB);
              link(eL, eT);
            } else {
              link(eR, eT);
              link(eL, eB);
            }
            break;
          }
          case 11:
            link(eR, eB);
            break;
          case 12:
            link(eL, eR);
            break;
          case 13:
            link(eT, eR);
            break;
          case 14:
            link(eL, eT);
            break;
        }
      }
    }

    // 4. Stitch directed contour cycles into C1 midpoint Quadratic Bezier SVG splines
    //    with adaptive Laplacian smoothing active during organic liquid motion.
    const parts: string[] = [];
    const loopX = this.loopX;
    const loopY = this.loopY;
    const smoothX = this.smoothX;
    const smoothY = this.smoothY;
    const maxPts = loopX.length;
    const smoothBlend = Math.min(0.45, waveWeight * 0.75 + kSmin * 0.008);

    for (let k = 0; k < this.activeCount; k++) {
      const seed = activeEdges[k];
      if (visited[seed] || nextEdge[seed] === -1) continue;

      let start = seed;
      let steps = 0;
      while (prevEdge[start] !== -1 && prevEdge[start] !== seed && steps < maxPts) {
        start = prevEdge[start];
        steps++;
      }

      let n = 0;
      let cur = start;
      let closed = false;
      while (cur !== -1 && !visited[cur] && n < maxPts) {
        visited[cur] = 1;
        loopX[n] = edgeX[cur];
        loopY[n] = edgeY[cur];
        n++;
        const nxt = nextEdge[cur];
        if (nxt === start) {
          closed = true;
          break;
        }
        cur = nxt;
      }

      if (n < 3) continue;

      let pxArr = loopX;
      let pyArr = loopY;
      if (closed && smoothBlend > 0.02 && n >= 6) {
        const keep = 1 - smoothBlend;
        const half = smoothBlend * 0.5;
        for (let p = 0; p < n; p++) {
          const prevIdx = p === 0 ? n - 1 : p - 1;
          const nextIdx = p + 1 === n ? 0 : p + 1;
          smoothX[p] = keep * loopX[p] + half * (loopX[prevIdx] + loopX[nextIdx]);
          smoothY[p] = keep * loopY[p] + half * (loopY[prevIdx] + loopY[nextIdx]);
        }
        pxArr = smoothX;
        pyArr = smoothY;
      }

      if (closed) {
        const mx0 = 0.5 * (pxArr[n - 1] + pxArr[0]);
        const my0 = 0.5 * (pyArr[n - 1] + pyArr[0]);
        let cmd = `M${mx0.toFixed(1)} ${my0.toFixed(1)}`;
        for (let p = 0; p < n; p++) {
          const nextIdx = p + 1 === n ? 0 : p + 1;
          const mx = 0.5 * (pxArr[p] + pxArr[nextIdx]);
          const my = 0.5 * (pyArr[p] + pyArr[nextIdx]);
          cmd += `Q${pxArr[p].toFixed(1)} ${pyArr[p].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        cmd += "Z";
        parts.push(cmd);
      } else {
        let cmd = `M${pxArr[0].toFixed(1)} ${pyArr[0].toFixed(1)}`;
        for (let p = 1; p < n - 1; p++) {
          const mx = 0.5 * (pxArr[p] + pxArr[p + 1]);
          const my = 0.5 * (pyArr[p] + pyArr[p + 1]);
          cmd += `Q${pxArr[p].toFixed(1)} ${pyArr[p].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        cmd += `L${pxArr[n - 1].toFixed(1)} ${pyArr[n - 1].toFixed(1)}`;
        parts.push(cmd);
      }
    }

    return parts.join("");
  }
}
