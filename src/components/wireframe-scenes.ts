// Advected Fluid Implicit SDF + Surface-Anchored Chladni Wave + Marching Squares
// C1 Quadratic-Spline Contour Engine driving 3 real full-viewport UI layouts:
//   Act I   (0 -> 1): SaaS Analytics Dashboard with Unbroken Full-Height Left Sidebar
//   Act II  (2 -> 3): Centered Editorial Marketing Landing Page
//   Act III (4 -> 5): 3-Pane IDE / AI Product Studio (Icon Rail + Explorer Sidebar + Split Canvas)
//
// All 16 containers are strictly 1-to-1 distinct (zero overlapping duplicates, zero
// shoulder bumps, zero single-frame pops) and partitioned into 4 non-crossing corridors
// around the centered content island (`bay`).

export type BoxPrim = {
  cx: number;
  cy: number;
  hx: number;
  hy: number;
  r: number;
  /** 0..0.22 spatial cascade delay across architectural zones */
  delay: number;
};

export type BayRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export const BLOCK_COUNT = 16;

const NX = 248;
const NY = 160;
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
  const sw = Math.max(22, w);
  const sh = Math.max(22, h);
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
  bay: BayRect,
  isMobile: boolean,
): BoxPrim[] {
  // ============================================================================
  // MOBILE REAL LAYOUTS (W < 880: 9 distinct blocks above bay, 7 distinct blocks below bay)
  // ============================================================================
  if (isMobile) {
    const pad = 16;
    const g = 12;
    const innerW = Math.max(260, W - pad * 2);
    const topEnd = Math.max(pad + 150, bay.top - 18);
    const botStart = Math.min(H - pad - 150, bay.bottom + 18);
    const topH = Math.max(130, topEnd - pad);
    const botH = Math.max(130, H - pad - botStart);

    // ACT I MOBILE: Dashboard (Left Sidebar + Search + Filter + Avatar + 4 Mini KPIs + Table + Bottom Bar)
    if (step === 0 || step === 1) {
      const rough = step === 0;
      const sideW = 80;
      const mainX = pad + sideW + g;
      const mainW = Math.max(140, W - pad - mainX);
      const navH = 32;
      const row1Y = pad + navH + g;
      const rowH = Math.max(36, Math.floor((topEnd - row1Y - g) * 0.5));
      const row2Y = row1Y + rowH + g;
      const colW = (mainW - g) * 0.5;

      const barH = 36;
      const tblH = Math.max(64, botH - barH - g);
      const barY = H - pad - barH;
      const tblColW = (innerW - g) * 0.5;
      const barPartW = (innerW - barH * 2 - g * 3) * 0.5;

      return [
        // B0..B7 above bay
        rough
          ? box(10, 10, sideW - 6, topH + 6, 7, 0.0)
          : box(pad, pad, sideW, topH, 14, 0.0),
        rough
          ? box(mainX - 4, 8, mainW - 84, 38, 19, 0.04)
          : box(mainX, pad, mainW - navH * 2 - 16, navH, 10, 0.04),
        rough
          ? box(W - pad - 74, 16, 34, 24, 6, 0.06)
          : box(W - pad - navH * 2 - 8, pad, navH, navH, 10, 0.06),
        rough
          ? box(W - pad - 34, 12, 36, 24, 12, 0.07)
          : box(W - pad - navH, pad, navH, navH, 10, 0.07),
        rough
          ? box(mainX - 4, row1Y + 6, colW + 2, rowH - 10, 7, 0.1)
          : box(mainX, row1Y, colW, rowH, 12, 0.1),
        rough
          ? box(mainX + colW + 6, row1Y - 4, colW - 4, rowH + 6, 20, 0.11)
          : box(mainX + colW + g, row1Y, colW, rowH, 12, 0.11),
        rough
          ? box(mainX + 4, row2Y + 4, colW - 6, rowH - 6, 18, 0.13)
          : box(mainX, row2Y, colW, rowH, 12, 0.13),
        rough
          ? box(mainX + colW + 14, row2Y - 2, colW - 8, rowH + 4, 7, 0.14)
          : box(mainX + colW + g, row2Y, colW, rowH, 12, 0.14),
        // B8..B15 below bay
        rough
          ? box(10, botStart + 8, tblColW - 2, (tblH - g) * 0.5 - 8, 7, 0.16)
          : box(pad, botStart, tblColW, (tblH - g) * 0.5, 12, 0.16),
        rough
          ? box(pad + tblColW + 16, botStart - 2, tblColW - 4, (tblH - g) * 0.5 + 2, 18, 0.17)
          : box(pad + tblColW + g, botStart, tblColW, (tblH - g) * 0.5, 12, 0.17),
        rough
          ? box(14, botStart + (tblH + g) * 0.5 + 4, tblColW - 4, (tblH - g) * 0.5 - 6, 18, 0.18)
          : box(pad, botStart + (tblH + g) * 0.5, tblColW, (tblH - g) * 0.5, 12, 0.18),
        rough
          ? box(pad + tblColW + 8, botStart + (tblH + g) * 0.5 - 2, tblColW + 2, (tblH - g) * 0.5, 7, 0.19)
          : box(pad + tblColW + g, botStart + (tblH + g) * 0.5, tblColW, (tblH - g) * 0.5, 12, 0.19),
        rough
          ? box(12, barY + 6, barPartW - 2, 28, 7, 0.21)
          : box(pad, barY, barPartW, barH, 10, 0.21),
        rough
          ? box(pad + barPartW + 8, barY - 2, barPartW - 2, 32, 16, 0.22)
          : box(pad + barPartW + g, barY, barPartW, barH, 10, 0.22),
        rough
          ? box(W - pad - barH * 2 - g - 2, barY + 4, barH + 2, 26, 6, 0.23)
          : box(W - pad - barH * 2 - g, barY, barH, barH, 10, 0.23),
        rough
          ? box(W - pad - barH + 2, barY - 4, barH + 2, 26, 13, 0.24)
          : box(W - pad - barH, barY, barH, barH, 10, 0.24),
      ];
    }

    // ACT II MOBILE: Marketing Page (8 distinct blocks above bay, 8 distinct blocks below bay)
    if (step === 2 || step === 3) {
      const rough = step === 2;
      const cx = W * 0.5;
      const navH = 32;
      const heroY = pad + navH + 14;
      const footH = 32;
      const bentoAvail = Math.max(76, botH - footH - g);
      const bentoRowH = (bentoAvail - g) * 0.5;
      const colW = (innerW - g) * 0.5;
      const footColW = (innerW - g * 3) * 0.25;
      const footY = H - pad - footH;

      return [
        // B0..B7 above bay
        rough
          ? box(10, pad + 4, 64, 26, 7, 0.02)
          : box(pad, pad, 72, navH, 10, 0.02),
        rough
          ? box(cx - 44, pad - 4, 96, 36, 18, 0.04)
          : box(cx - 52, pad, 104, navH, 16, 0.04),
        rough
          ? box(W - pad - 118, pad + 6, 44, 24, 6, 0.05)
          : box(W - pad - 72 - 8 - 44, pad, 44, navH, 10, 0.05),
        rough
          ? box(W - pad - 68, pad - 4, 72, 38, 7, 0.06)
          : box(W - pad - 72, pad, 72, navH, 10, 0.06),
        rough
          ? box(cx - 36, heroY - 4, 96, 22, 6, 0.09)
          : box(cx - 48, heroY, 96, 24, 12, 0.09),
        rough
          ? box(pad + 4, heroY + 26, innerW - 8, 38, 19, 0.11)
          : box(cx - innerW * 0.42, heroY + 34, innerW * 0.84, 38, 12, 0.11),
        rough
          ? box(cx - 106, heroY + 74, 102, 40, 7, 0.13)
          : box(cx - 98, heroY + 84, 92, 34, 10, 0.13),
        rough
          ? box(cx + 6, heroY + 84, 88, 24, 12, 0.14)
          : box(cx + 6, heroY + 84, 92, 34, 10, 0.14),
        // B8..B15 below bay (4 Bento cards + 4 Footer blocks)
        rough
          ? box(10, botStart + 6, colW - 2, bentoRowH - 8, 7, 0.17)
          : box(pad, botStart, colW, bentoRowH, 12, 0.17),
        rough
          ? box(pad + colW + 16, botStart - 2, colW - 4, bentoRowH + 2, 20, 0.18)
          : box(pad + colW + g, botStart, colW, bentoRowH, 12, 0.18),
        rough
          ? box(14, botStart + bentoRowH + g + 4, colW - 4, bentoRowH - 6, 20, 0.19)
          : box(pad, botStart + bentoRowH + g, colW, bentoRowH, 12, 0.19),
        rough
          ? box(pad + colW + 8, botStart + bentoRowH + g - 2, colW + 2, bentoRowH, 7, 0.2)
          : box(pad + colW + g, botStart + bentoRowH + g, colW, bentoRowH, 12, 0.2),
        ...[0, 1, 2, 3].map((idx) =>
          rough
            ? box(
                pad + idx * (footColW + g) + (idx % 2 === 0 ? -3 : 4),
                footY + (idx % 2 === 0 ? 4 : -2),
                footColW,
                26,
                idx % 2 === 0 ? 6 : 13,
                0.22 + idx * 0.005,
              )
            : box(pad + idx * (footColW + g), footY, footColW, footH, 8, 0.22 + idx * 0.005),
        ),
      ];
    }

    // ACT III MOBILE: 3-Pane Studio (8 distinct blocks above bay, 8 distinct blocks below bay)
    const rough = step === 4;
    const railW = 40;
    const expX = pad + railW + 10;
    const expW = 76;
    const stageX = expX + expW + 10;
    const stageW = Math.max(110, W - pad - stageX);
    const tabH = 32;
    const cardH = Math.max(40, (topH - tabH - g * 2) * 0.5);

    const compH = 40;
    const compY = H - pad - compH;
    const lowAvail = Math.max(72, botH - compH - g);
    const lowRowH = (lowAvail - g) * 0.5;
    const lowColW = (innerW - g) * 0.5;
    const compPartW = (innerW - compH * 2 - g * 3) * 0.5;

    return [
      // B0..B7 above bay
      rough
        ? box(10, 10, railW - 4, topH + 4, 7, 0.0)
        : box(pad, pad, railW, topH, 12, 0.0),
      rough
        ? box(expX - 3, 14, expW + 2, topH - 6, 20, 0.02)
        : box(expX, pad, expW, topH, 12, 0.02),
      rough
        ? box(stageX - 2, 8, stageW - 76, 36, 18, 0.05)
        : box(stageX, pad, stageW - tabH * 2 - 16, tabH, 10, 0.05),
      rough
        ? box(W - pad - 70, 16, 32, 24, 6, 0.06)
        : box(W - pad - tabH * 2 - 8, pad, tabH, tabH, 10, 0.06),
      rough
        ? box(W - pad - 32, 10, 34, 24, 12, 0.07)
        : box(W - pad - tabH, pad, tabH, tabH, 10, 0.07),
      rough
        ? box(stageX + 4, pad + tabH + 8, stageW - 6, cardH - 6, 18, 0.1)
        : box(stageX, pad + tabH + g, stageW, cardH, 12, 0.1),
      rough
        ? box(stageX - 2, pad + tabH + cardH + g * 2 + 2, (stageW - 10) * 0.5, cardH - 4, 7, 0.12)
        : box(stageX, pad + tabH + cardH + g * 2, (stageW - 10) * 0.5, cardH, 10, 0.12),
      rough
        ? box(stageX + (stageW + 10) * 0.5 + 2, pad + tabH + cardH + g * 2 - 2, (stageW - 10) * 0.5, cardH, 16, 0.13)
        : box(stageX + (stageW + 10) * 0.5, pad + tabH + cardH + g * 2, (stageW - 10) * 0.5, cardH, 10, 0.13),
      // B8..B15 below bay
      rough
        ? box(10, botStart + 6, lowColW - 2, lowRowH - 8, 7, 0.16)
        : box(pad, botStart, lowColW, lowRowH, 12, 0.16),
      rough
        ? box(pad + lowColW + 16, botStart - 2, lowColW - 4, lowRowH + 2, 18, 0.17)
        : box(pad + lowColW + g, botStart, lowColW, lowRowH, 12, 0.17),
      rough
        ? box(14, botStart + lowRowH + g + 4, lowColW - 4, lowRowH - 6, 18, 0.18)
        : box(pad, botStart + lowRowH + g, lowColW, lowRowH, 12, 0.18),
      rough
        ? box(pad + lowColW + 8, botStart + lowRowH + g - 2, lowColW + 2, lowRowH, 7, 0.19)
        : box(pad + lowColW + g, botStart + lowRowH + g, lowColW, lowRowH, 12, 0.19),
      rough
        ? box(12, compY + 4, compPartW, 32, 7, 0.21)
        : box(pad, compY, compPartW, compH, 10, 0.21),
      rough
        ? box(pad + compPartW + 8, compY - 2, compPartW, 36, 18, 0.22)
        : box(pad + compPartW + g, compY, compPartW, compH, 10, 0.22),
      rough
        ? box(W - pad - compH * 2 - 14, compY + 6, compH + 4, 26, 6, 0.23)
        : box(W - pad - compH * 2 - g, compY, compH, compH, 10, 0.23),
      rough
        ? box(W - pad - compH + 2, compY - 4, compH + 4, 26, 13, 0.24)
        : box(W - pad - compH, compY, compH, compH, 10, 0.24),
    ];
  }

  // ============================================================================
  // DESKTOP FULL-VIEWPORT 16-TO-16-TO-16 DISTINCT BIJECTION (ZERO DUPLICATES!)
  //   B0..B2   -> Left Corridor   (x_right <= bay.left - bayGap)
  //   B3..B9   -> Top Corridor    (y_bottom <= bay.top - bayGap)
  //   B10..B12 -> Right Corridor  (x_left >= bay.right + bayGap)
  //   B13..B15 -> Bottom Corridor (y_top >= bay.bottom + bayGap)
  // ============================================================================
  const pad = 20;
  const g = 16;
  const bayGap = 30;

  const bayL = bay.left;
  const bayR = bay.right;
  const bayT = bay.top;
  const bayB = bay.bottom;
  const midW = Math.max(260, bayR - bayL);
  const midH = Math.max(130, bayB - bayT);

  // ============================================================================
  // ACT I: SAAS ANALYTICS DASHBOARD WITH FULL-HEIGHT LEFT SIDEBAR (0 -> 1)
  // ============================================================================
  if (step === 0 || step === 1) {
    const rough = step === 0;
    const sideW = Math.min(220, Math.max(176, Math.round((bayL - pad - bayGap) * 0.42)));
    const mainX = pad + sideW + g;
    const mainW = W - pad - mainX;

    const navH = 42;
    const kpiY = pad + navH + g;
    const kpiH = Math.min(108, Math.max(80, Math.round((bayT - bayGap - kpiY - g) * 0.52)));

    const leftChartW = Math.max(160, bayL - bayGap - mainX);
    const centerHalfW = (midW - g) * 0.5;
    const rightColX = bayR + bayGap;
    const rightColW = Math.max(180, W - pad - rightColX);

    const kpi1W = leftChartW;
    const kpiMidTotal = midW + bayGap * 2 - g * 3;
    const kpi2W = kpiMidTotal * 0.5;
    const kpi3W = kpiMidTotal - kpi2W;
    const kpi2X = mainX + kpi1W + g;
    const kpi3X = kpi2X + kpi2W + g;

    const midRowY = kpiY + kpiH + g;
    const leftChartH = Math.max(140, bayB - midRowY);
    const centerStripH = Math.max(64, bayT - bayGap - midRowY);
    const rightCardH = (leftChartH - g) * 0.5;

    const botY = bayB + bayGap;
    const botH = Math.max(140, H - pad - botY);
    const wideTableW = bayR - mainX;
    const barH = 42;
    const feedH = Math.max(68, botH - barH - g);
    const barY = H - pad - barH;

    return [
      // LEFT CORRIDOR (B0: Full-height Far-Left Sidebar, B1: Upper-Left KPI-1, B2: Lower-Left Chart)
      rough
        ? box(12, 14, sideW - 8, H - 30, 8, 0.0)
        : box(pad, pad, sideW, H - pad * 2, 16, 0.0),
      rough
        ? box(mainX - 6, kpiY + 10, kpi1W + 2, kpiH - 18, 7, 0.06)
        : box(mainX, kpiY, kpi1W, kpiH, 16, 0.06),
      rough
        ? box(mainX - 6, midRowY + 10, leftChartW + 4, leftChartH - 18, 8, 0.11)
        : box(mainX, midRowY, leftChartW, leftChartH, 16, 0.11),

      // TOP CORRIDOR (B3..B9)
      rough
        ? box(mainX - 8, 12, Math.min(340, mainW * 0.34), 50, 25, 0.02)
        : box(mainX, pad, Math.min(340, mainW * 0.34), navH, 12, 0.02),
      rough
        ? box(W - pad - 190, 26, 114, 30, 7, 0.04)
        : box(W - pad - navH - 12 - 112, pad, 112, navH, 12, 0.04),
      rough
        ? box(W - pad - 60, 14, 58, 30, 15, 0.05)
        : box(W - pad - navH, pad, navH, navH, 12, 0.05),
      rough
        ? box(kpi2X - 4, kpiY - 6, kpi2W - 8, kpiH + 10, 26, 0.08)
        : box(kpi2X, kpiY, kpi2W, kpiH, 16, 0.08),
      rough
        ? box(kpi3X + 8, kpiY + 8, kpi3W - 10, kpiH - 14, 7, 0.09)
        : box(kpi3X, kpiY, kpi3W, kpiH, 16, 0.09),
      rough
        ? box(bayL - 4, midRowY + 8, centerHalfW - 8, centerStripH - 14, 22, 0.12)
        : box(bayL, midRowY, centerHalfW, centerStripH, 14, 0.12),
      rough
        ? box(bayL + centerHalfW + 20, midRowY - 2, centerHalfW - 8, centerStripH, 7, 0.13)
        : box(bayL + centerHalfW + g, midRowY, centerHalfW, centerStripH, 14, 0.13),

      // RIGHT CORRIDOR (B10, B11, B12)
      rough
        ? box(rightColX + 8, kpiY - 4, rightColW - 8, kpiH + 8, 24, 0.1)
        : box(rightColX, kpiY, rightColW, kpiH, 16, 0.1),
      rough
        ? box(rightColX + 10, midRowY - 4, rightColW - 12, rightCardH + 6, 24, 0.14)
        : box(rightColX, midRowY, rightColW, rightCardH, 16, 0.14),
      rough
        ? box(rightColX + 2, midRowY + rightCardH + g + 8, rightColW - 4, rightCardH - 12, 7, 0.15)
        : box(rightColX, midRowY + rightCardH + g, rightColW, rightCardH, 16, 0.15),

      // BOTTOM CORRIDOR (B13: Wide Data Table, B14: Bottom-Right Feed, B15: Bottom Pagination Bar)
      rough
        ? box(mainX - 6, botY + 10, wideTableW - 8, botH - 18, 8, 0.17)
        : box(mainX, botY, wideTableW, botH, 16, 0.17),
      rough
        ? box(rightColX + 8, botY + 2, rightColW - 10, feedH - 8, 24, 0.19)
        : box(rightColX, botY, rightColW, feedH, 16, 0.19),
      rough
        ? box(rightColX + 2, barY + 6, rightColW - 4, 32, 7, 0.2)
        : box(rightColX, barY, rightColW, barH, 12, 0.2),
    ];
  }

  // ============================================================================
  // ACT II: EDITORIAL MARKETING LANDING PAGE (2 = Bad UI -> 3 = Polished UI)
  // ============================================================================
  if (step === 2 || step === 3) {
    const rough = step === 2;
    const mPad = Math.max(36, Math.round(W * 0.032));
    const navH = 40;
    const cx = W * 0.5;

    const upperY = pad + navH + 22;
    const upperH = Math.max(120, bayT - bayGap - upperY);
    const leftWingW = Math.max(180, bayL - bayGap - mPad);
    const rightWingX = bayR + bayGap;
    const rightWingW = Math.max(180, W - mPad - rightWingX);

    const botY = bayB + bayGap;
    const footH = 38;
    const bentoH = Math.max(116, H - pad - footH - g - botY);

    const b1X = mPad;
    const b1W = leftWingW;
    const b2X = mPad + leftWingW + g;
    const b2W = Math.max(200, rightWingX - g - b2X);
    const b3X = rightWingX;
    const b3W = rightWingW;
    const bentoTotalW = W - mPad * 2;

    const eyeH = 26;
    const headH = 54;
    const ctaH = 40;
    const stackH = eyeH + 14 + headH + 16 + ctaH;
    const heroTop = upperY + Math.max(0, Math.round((upperH - stackH) * 0.5));
    const ctaY = heroTop + eyeH + 14 + headH + 16;

    return [
      // LEFT CORRIDOR (Monotone non-crossing: B0 Top-Left Brand Pill, B1 Upper-Left Window, B2 Lower-Left Window)
      rough
        ? box(mPad - 8, pad + 6, 98, 30, 7, 0.01)
        : box(mPad, pad, 112, navH, 12, 0.01),
      rough
        ? box(mPad - 6, upperY + 10, leftWingW - 10, upperH - 18, 8, 0.06)
        : box(mPad, upperY, leftWingW, upperH, 18, 0.06),
      rough
        ? box(mPad + 8, bayT + 6, leftWingW - 12, midH - 12, 26, 0.11)
        : box(mPad, bayT, leftWingW, midH, 18, 0.11),

      // TOP CORRIDOR (B3..B9)
      rough
        ? box(cx - 128, pad - 4, 296, 46, 8, 0.02)
        : box(cx - 156, pad, 312, navH, 20, 0.02),
      rough
        ? box(W - mPad - 222, pad + 8, 88, 30, 15, 0.04)
        : box(W - mPad - 108 - 10 - 88, pad, 88, navH, 12, 0.04),
      rough
        ? box(W - mPad - 120, pad - 4, 122, 46, 7, 0.05)
        : box(W - mPad - 108, pad, 108, navH, 12, 0.05),
      rough
        ? box(cx - 38, heroTop - 4, 124, 26, 7, 0.07)
        : box(cx - 58, heroTop, 116, eyeH, 13, 0.07),
      rough
        ? box(bayL - 8, heroTop + 30, midW + 16, 56, 24, 0.09)
        : box(bayL, heroTop + eyeH + 14, midW, headH, 14, 0.09),
      rough
        ? box(cx - 140, heroTop + 98, 134, 44, 7, 0.11)
        : box(cx - 128, ctaY, 122, ctaH, 10, 0.11),
      rough
        ? box(cx + 8, heroTop + 108, 114, 28, 14, 0.12)
        : box(cx + 6, ctaY, 122, ctaH, 10, 0.12),

      // RIGHT CORRIDOR (B10, B11, B12)
      rough
        ? box(rightWingX + 8, upperY - 4, rightWingW - 10, upperH + 4, 26, 0.08)
        : box(rightWingX, upperY, rightWingW, upperH, 18, 0.08),
      rough
        ? box(rightWingX + 2, bayT + 8, rightWingW - 4, midH - 14, 8, 0.13)
        : box(rightWingX, bayT, rightWingW, midH, 18, 0.13),
      rough
        ? box(b3X + 8, botY + 8, b3W - 10, bentoH - 14, 8, 0.18)
        : box(b3X, botY, b3W, bentoH, 18, 0.18),

      // BOTTOM CORRIDOR (B13: Bento-1, B14: Bento-2, B15: Full-Width Footer Bar)
      rough
        ? box(b1X - 6, botY + 10, b1W - 6, bentoH - 18, 8, 0.16)
        : box(b1X, botY, b1W, bentoH, 18, 0.16),
      rough
        ? box(b2X + 6, botY + 2, b2W - 10, bentoH - 6, 26, 0.17)
        : box(b2X, botY, b2W, bentoH, 18, 0.17),
      rough
        ? box(mPad - 4, H - pad - 34, bentoTotalW + 8, 32, 7, 0.2)
        : box(mPad, H - pad - footH, bentoTotalW, footH, 12, 0.2),
    ];
  }

  // ============================================================================
  // ACT III: 3-PANE IDE / AI PRODUCT STUDIO (4 = Bad UI -> 5 = Polished UI)
  // ============================================================================
  const rough = step === 4;
  const railW = 56;
  const expX = pad + railW + 12;
  const expW = Math.min(196, Math.max(152, Math.round((bayL - bayGap - expX) * 0.48)));
  const workX = expX + expW + g;

  const tabH = 42;
  const bodyY = pad + tabH + g;
  const leftThreadW = Math.max(140, bayL - bayGap - workX);
  const leftThreadH = bayB - bodyY;

  const centerToolH = Math.max(64, bayT - bayGap - bodyY);
  const centerHalfW = (midW - g) * 0.5;
  const topMidPill1W = Math.round((midW - 12) * 0.46);
  const topMidPill2W = midW - 12 - topMidPill1W;

  const rightStageX = bayR + bayGap;
  const rightStageW = Math.max(180, W - pad - rightStageX);
  const rightStageH = bayB - bodyY;

  const botY = bayB + bayGap;
  const botH = Math.max(140, H - pad - botY);
  const compH = 46;
  const diffH = Math.max(72, botH - compH - 14);
  const compW = bayR - workX;
  const compY = H - pad - compH;
  const twinInspW = (rightStageW - g) * 0.5;

  return [
    // LEFT CORRIDOR (Monotone non-crossing: B0 56px Icon Rail, B1 192px Explorer Sidebar, B2 Thread Card)
    rough
      ? box(12, 14, railW - 6, H - 30, 8, 0.0)
      : box(pad, pad, railW, H - pad * 2, 16, 0.0),
    rough
      ? box(expX - 4, 16, expW + 4, H - 34, 24, 0.09)
      : box(expX, pad, expW, H - pad * 2, 16, 0.02),
    rough
      ? box(workX - 4, bodyY + 10, leftThreadW + 2, leftThreadH - 18, 8, 0.03)
      : box(workX, bodyY, leftThreadW, leftThreadH, 16, 0.1),

    // TOP CORRIDOR (B3..B9)
    rough
      ? box(workX - 4, 12, Math.min(228, leftThreadW + 16), 48, 24, 0.03)
      : box(workX, pad, Math.min(232, leftThreadW + 16), tabH, 12, 0.03),
    rough
      ? box(W - pad - 184, 26, 108, 30, 7, 0.05)
      : box(W - pad - tabH - 12 - 108, pad, 108, tabH, 12, 0.05),
    rough
      ? box(W - pad - 58, 14, 56, 30, 15, 0.06)
      : box(W - pad - tabH, pad, tabH, tabH, 12, 0.06),
    rough
      ? box(bayL - 4, 24, topMidPill1W - 6, 32, 7, 0.04)
      : box(bayL, pad, topMidPill1W, tabH, 12, 0.04),
    rough
      ? box(bayL + topMidPill1W + 16, 12, topMidPill2W - 4, 48, 22, 0.05)
      : box(bayL + topMidPill1W + 12, pad, topMidPill2W, tabH, 12, 0.05),
    rough
      ? box(bayL - 4, bodyY + 8, centerHalfW - 8, centerToolH - 14, 7, 0.09)
      : box(bayL, bodyY, centerHalfW, centerToolH, 14, 0.09),
    rough
      ? box(bayL + centerHalfW + 20, bodyY - 2, centerHalfW - 8, centerToolH, 24, 0.1)
      : box(bayL + centerHalfW + g, bodyY, centerHalfW, centerToolH, 14, 0.1),

    // RIGHT CORRIDOR (B10: Towering Live Preview Stage, B11 & B12: Twin Right Inspector Cards)
    rough
      ? box(rightStageX + 8, bodyY - 4, rightStageW - 10, rightStageH + 4, 26, 0.12)
      : box(rightStageX, bodyY, rightStageW, rightStageH, 18, 0.12),
    rough
      ? box(rightStageX + 2, botY + 10, twinInspW - 6, botH - 18, 8, 0.17)
      : box(rightStageX, botY, twinInspW, botH, 16, 0.17),
    rough
      ? box(rightStageX + twinInspW + g + 8, botY + 2, twinInspW - 6, botH - 6, 24, 0.18)
      : box(rightStageX + twinInspW + g, botY, twinInspW, botH, 16, 0.18),

    // BOTTOM CORRIDOR (Monotone non-crossing: B13 Diff Card, B14 1:1 Send Square, B15 Bottom Prompt Composer Bar)
    rough
      ? box(workX - 6, botY + 8, compW + 4, diffH - 14, 8, 0.04)
      : box(workX, botY, compW, diffH, 16, 0.15),
    rough
      ? box(bayR - 56, compY + 6, 58, 32, 16, 0.19)
      : box(bayR - compH, compY, compH, compH, 12, 0.19),
    rough
      ? box(workX - 4, compY - 4, compW - 66, 50, 8, 0.2)
      : box(workX, compY, compW - compH - 12, compH, 12, 0.2),
  ];
}

export type FrameParams = {
  W: number;
  H: number;
  bay: BayRect;
  boxesA: readonly BoxPrim[];
  boxesB: readonly BoxPrim[] | null;
  /** Smooth-min radius in pixels for organic liquid fusion */
  kSmin: number;
  /** Temporary corner-rounding boost in pixels so underlying boxes never kink Chladni lobes */
  rBoost: number;
  /** 0..1 scene potential blend under the Chladni wave */
  morphBlend: number;
  /** 0..0.90 isotropic Chladni standing-wave weight */
  waveWeight: number;
  /** 0, 1, or 2 — selects Chladni harmonic phase per page transformation */
  waveAct: number;
  /** Smoothly eased phase glide */
  waveDrift: number;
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
      if (dx > d && dy > d) continue;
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

const ACT_PHASES: readonly [number, number, number][] = [
  [0.42, 0.88, 0.96],
  [1.52, 0.28, 1.06],
  [2.38, 1.32, 0.92],
];

export class FullViewportContourEngine {
  private readonly grid = new Float32Array(COLS * ROWS);
  private readonly cosMX = new Float32Array(COLS);
  private readonly cosNX = new Float32Array(COLS);
  private readonly cosNY = new Float32Array(ROWS);
  private readonly cosMY = new Float32Array(ROWS);

  private readonly edgeX = new Float32Array(TOTAL_EDGES);
  private readonly edgeY = new Float32Array(TOTAL_EDGES);
  private readonly nextEdge = new Int32Array(TOTAL_EDGES).fill(-1);
  private readonly prevEdge = new Int32Array(TOTAL_EDGES).fill(-1);
  private readonly visited = new Uint8Array(TOTAL_EDGES);
  private readonly activeEdges = new Int32Array(TOTAL_EDGES);
  private activeCount = 0;

  private readonly loopX = new Float32Array(4096);
  private readonly loopY = new Float32Array(4096);

  renderPath(params: FrameParams): string {
    const {
      W,
      H,
      bay,
      boxesA,
      boxesB,
      kSmin,
      rBoost,
      morphBlend,
      waveWeight,
      waveAct,
      waveDrift,
    } = params;

    const dx = W / NX;
    const dy = H / NY;
    const isMobile = W < 880;
    const pad = isMobile ? 16 : 20;
    const bayGap = isMobile ? 18 : 28;
    const invSigmaOut = 1 / (isMobile ? 48 : 68);
    const invSigmaIn = 1 / (isMobile ? 16 : 22);

    const frameCx = W * 0.5;
    const frameCy = H * 0.5;
    const frameHx = W * 0.5 - pad;
    const frameHy = H * 0.5 - pad;

    const bayCx = 0.5 * (bay.left + bay.right);
    const bayCy = 0.5 * (bay.top + bay.bottom);
    const bayHx = 0.5 * (bay.right - bay.left);
    const bayHy = 0.5 * (bay.bottom - bay.top);
    const safeBayHx = bayHx + bayGap;
    const safeBayHy = bayHy + bayGap;

    const hasWave = waveWeight > 0.001;
    const hasDualScene = boxesB !== null && morphBlend > 0.0005;

    let waveGain = 0.74;
    let alpha = 1;

    if (hasWave) {
      const [phiX, phiY, a] = ACT_PHASES[waveAct % 3];
      alpha = a;
      // Gain 1.48 / (1 + alpha) lets Chladni hyperbolic saddle ridges sweep cleanly
      // through deep card interiors into interconnected full-viewport organic ribbons.
      waveGain = 1.48 / (1 + alpha);
      const lobeScale = isMobile ? 250 : 390;
      const m = Math.max(1.6, W / lobeScale);
      const n = Math.max(1.35, H / lobeScale);

      for (let i = 0; i <= NX; i++) {
        const xNorm = i / NX;
        this.cosMX[i] = Math.cos(Math.PI * m * xNorm + phiX + waveDrift);
        this.cosNX[i] = Math.cos(Math.PI * n * xNorm - phiY + waveDrift * 0.84);
      }
      for (let j = 0; j <= NY; j++) {
        const yNorm = j / NY;
        this.cosNY[j] = Math.cos(Math.PI * n * yNorm + phiY - waveDrift * 0.72);
        this.cosMY[j] = Math.cos(Math.PI * m * yNorm - phiX - waveDrift * 0.64);
      }
    }

    const grid = this.grid;
    const meniscusK = 0.6 * waveWeight;

    // 1. Evaluate 2D implicit surface across (NX+1) x (NY+1)
    for (let j = 0; j <= NY; j++) {
      const py = j * dy;
      const rowOffset = j * COLS;

      if (j === 0 || j === NY) {
        for (let i = 0; i <= NX; i++) {
          grid[rowOffset + i] = 1.5;
        }
        continue;
      }

      const cNY = hasWave ? this.cosNY[j] : 0;
      const cMY = hasWave ? this.cosMY[j] : 0;

      for (let i = 0; i <= NX; i++) {
        if (i === 0 || i === NX) {
          grid[rowOffset + i] = 1.5;
          continue;
        }

        const px = i * dx;
        const dBayRaw = sdRoundBox(px, py, bayCx, bayCy, bayHx, bayHy, 20);
        if (dBayRaw <= 0) {
          grid[rowOffset + i] = 1.5;
          continue;
        }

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
          val =
            (1 - morphBlend) * fastTanh(normA) + morphBlend * fastTanh(normB);
        } else {
          val = fastTanh(normA);
        }

        if (hasWave) {
          const psi =
            (this.cosMX[i] * cNY + alpha * this.cosNX[i] * cMY) * waveGain -
            0.03;
          val = (1 - waveWeight) * val + waveWeight * psi;

          // Rounded liquid-mercury meniscus along the outer viewport frame and centered #connect island
          const dFrame = -sdRoundBox(
            px,
            py,
            frameCx,
            frameCy,
            frameHx,
            frameHy,
            28,
          );
          const dIsland = sdRoundBox(
            px,
            py,
            bayCx,
            bayCy,
            safeBayHx,
            safeBayHy,
            38,
          );
          const dSafe = sminQuad(dFrame, dIsland, 36);
          const boundVal = fastTanh(-dSafe * invSigmaOut);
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
    const parts: string[] = [];
    const loopX = this.loopX;
    const loopY = this.loopY;
    const maxPts = loopX.length;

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

      if (closed) {
        const mx0 = 0.5 * (loopX[n - 1] + loopX[0]);
        const my0 = 0.5 * (loopY[n - 1] + loopY[0]);
        let cmd = `M${mx0.toFixed(1)} ${my0.toFixed(1)}`;
        for (let p = 0; p < n; p++) {
          const nextIdx = p + 1 === n ? 0 : p + 1;
          const mx = 0.5 * (loopX[p] + loopX[nextIdx]);
          const my = 0.5 * (loopY[p] + loopY[nextIdx]);
          cmd += `Q${loopX[p].toFixed(1)} ${loopY[p].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        cmd += "Z";
        parts.push(cmd);
      } else {
        let cmd = `M${loopX[0].toFixed(1)} ${loopY[0].toFixed(1)}`;
        for (let p = 1; p < n - 1; p++) {
          const mx = 0.5 * (loopX[p] + loopX[p + 1]);
          const my = 0.5 * (loopY[p] + loopY[p + 1]);
          cmd += `Q${loopX[p].toFixed(1)} ${loopY[p].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        cmd += `L${loopX[n - 1].toFixed(1)} ${loopY[n - 1].toFixed(1)}`;
        parts.push(cmd);
      }
    }

    return parts.join("");
  }
}
