"use client";

import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  BLOCK_COUNT,
  type BayRect,
  type BoxPrim,
  FullViewportContourEngine,
  buildSceneBoxes,
} from "./wireframe-scenes";
import styles from "./polish-stage.module.css";

/* Custom Newton-Raphson cubic-bezier evaluators:
   - easePolish: cubic-bezier(0.32, 0.72, 0, 1) — Apple fluid layout snap (zero overshoot, zero bumps)
   - easeFlow:   cubic-bezier(0.55, 0, 0.15, 1) — smooth asymmetric S-curve for advected fluid morphs */
function createBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-6) return sampleY(t);
      const d = slopeX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 10; i++) {
      const sx = sampleX(t);
      if (Math.abs(sx - x) < 1e-6) break;
      if (x > sx) lo = t;
      else hi = t;
      t = (lo + hi) * 0.5;
    }
    return sampleY(t);
  };
}

const easePolish = createBezier(0.32, 0.72, 0, 1);

/* Poised, unhurried 3-act cadence (0% CPU during resting holds):
   0 (Bad Dashboard)      --[1020ms organic liquid polish]------> 1 (Polished Dashboard w/ Full-Height Sidebar)
   1 (Polished Dashboard) --[1560ms Chladni standing-wave flow]-> 2 (Bad Marketing Page)
   2 (Bad Marketing Page) --[1020ms organic liquid polish]------> 3 (Polished Marketing Page)
   3 (Polished Marketing) --[1560ms Chladni standing-wave flow]-> 4 (Bad 3-Pane Studio)
   4 (Bad 3-Pane Studio)  --[1020ms organic liquid polish]------> 5 (Polished 3-Pane Studio)
   5 (Polished Studio)    --[1560ms Chladni standing-wave flow]-> 0 (Bad Dashboard) */
const STEP_HOLD_MS = [1350, 2100, 1350, 2100, 1350, 2100] as const;
const STEP_TRANSITION_MS = [1020, 1560, 1020, 1560, 1020, 1560] as const;

const SSR_BAY: BayRect = {
  left: 552,
  top: 375,
  right: 888,
  bottom: 525,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function windowProgress(u: number, start: number, end: number): number {
  if (u <= start) return 0;
  if (u >= end) return 1;
  return (u - start) / (end - start);
}

/** Quintic C2 Perlin smootherstep: zero 1st & 2nd derivatives at both endpoints */
function smootherstep(e0: number, e1: number, x: number): number {
  if (x <= e0) return 0;
  if (x >= e1) return 1;
  const t = (x - e0) / (e1 - e0);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function makeScratchBoxes(): BoxPrim[] {
  const arr: BoxPrim[] = [];
  for (let i = 0; i < BLOCK_COUNT; i++) {
    arr.push({ cx: 0, cy: 0, hx: 20, hy: 20, r: 8, delay: 0 });
  }
  return arr;
}

function buildDonutClipPath(W: number, H: number, bay: BayRect): string {
  return `M0 0H${W}V${H}H0ZM${bay.left} ${bay.top}V${bay.bottom}H${bay.right}V${bay.top}Z`;
}

export function PolishStage({ children }: { children: ReactNode }) {
  const rawId = useId();
  const clipId = `living-ui-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const bayRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const clipPathElRef = useRef<SVGPathElement | null>(null);
  const contourPathRef = useRef<SVGPathElement | null>(null);
  const engineRef = useRef<FullViewportContourEngine | null>(null);

  const ssrInitial = useMemo(() => {
    const engine = new FullViewportContourEngine();
    const boxes = buildSceneBoxes(1, 1440, 900, SSR_BAY, false);
    const d = engine.renderPath({
      W: 1440,
      H: 900,
      bay: SSR_BAY,
      boxesA: boxes,
      boxesB: null,
      kSmin: 0,
      rBoost: 0,
      morphBlend: 0,
      waveWeight: 0,
      waveAct: 0,
      waveDrift: 0,
    });
    return {
      d,
      clip: buildDonutClipPath(1440, 900, SSR_BAY),
    };
  }, []);

  const runtimeRef = useRef<{
    W: number;
    H: number;
    bay: BayRect;
    isMobile: boolean;
    reduced: boolean;
    step: number;
    phase: "hold" | "transition";
    phaseElapsedMs: number;
    scenes: BoxPrim[][];
    scratchBoxes: BoxPrim[];
  }>({
    W: 1440,
    H: 900,
    bay: SSR_BAY,
    isMobile: false,
    reduced: false,
    step: 0,
    phase: "hold",
    phaseElapsedMs: 0,
    scenes: [],
    scratchBoxes: makeScratchBoxes(),
  });

  const paintCurrentState = useCallback(() => {
    const rt = runtimeRef.current;
    const pathEl = contourPathRef.current;
    if (!pathEl || rt.scenes.length < 6) return;

    if (!engineRef.current) {
      engineRef.current = new FullViewportContourEngine();
    }
    const engine = engineRef.current;
    const fromStep = rt.step;

    if (rt.phase === "hold" || rt.reduced) {
      const d = engine.renderPath({
        W: rt.W,
        H: rt.H,
        bay: rt.bay,
        boxesA: rt.scenes[fromStep],
        boxesB: null,
        kSmin: 0,
        rBoost: 0,
        morphBlend: 0,
        waveWeight: 0,
        waveAct: 0,
        waveDrift: 0,
      });
      pathEl.setAttribute("d", d);
      return;
    }

    const toStep = (fromStep + 1) % 6;
    const dur = STEP_TRANSITION_MS[fromStep];
    const rawU = clamp01(rt.phaseElapsedMs / dur);
    const fromBoxes = rt.scenes[fromStep];
    const toBoxes = rt.scenes[toStep];
    const isPolishPass = fromStep % 2 === 0;

    if (isPolishPass) {
      // Bad UI -> Polished UI: subtle organic surface-tension breathe as containers settle into alignment
      for (let i = 0; i < BLOCK_COUNT; i++) {
        const a = fromBoxes[i];
        const b = toBoxes[i];
        const dly = Math.min(0.18, b.delay);
        const u = easePolish(windowProgress(rawU, dly, 1));
        const hx = lerp(a.hx, b.hx, u);
        const hy = lerp(a.hy, b.hy, u);
        const dst = rt.scratchBoxes[i];
        dst.cx = lerp(a.cx, b.cx, u);
        dst.cy = lerp(a.cy, b.cy, u);
        dst.hx = hx;
        dst.hy = hy;
        dst.r = Math.min(lerp(a.r, b.r, u), hx, hy);
      }

      const sinPi = Math.sin(Math.PI * rawU);
      const bell2 = sinPi * sinPi;
      const kScale = rt.isMobile ? 0.65 : 1;

      const d = engine.renderPath({
        W: rt.W,
        H: rt.H,
        bay: rt.bay,
        boxesA: rt.scratchBoxes,
        boxesB: null,
        kSmin: 10 * kScale * bell2,
        rBoost: 10 * bell2,
        morphBlend: 0,
        waveWeight: 0.05 * bell2,
        waveAct: Math.floor(fromStep / 2),
        waveDrift: (smootherstep(0, 1, rawU) - 0.5) * 0.6,
      });
      pathEl.setAttribute("d", d);
      return;
    }

    // Polished Page -> Next Page Archetype:
    // Pill-rounding leads wave onset and lingers through wave settle so flat gutters never
    // half-bridge into needle slits, while the full-viewport Chladni standing wave dissolves
    // the entire UI into sweeping interconnected organic ribbons at the peak.
    const pillEnv =
      smootherstep(0, 0.24, rawU) * (1 - smootherstep(0.76, 1, rawU));
    const waveEnv =
      smootherstep(0.05, 0.38, rawU) * (1 - smootherstep(0.62, 0.95, rawU));
    const morphBlend = smootherstep(0.2, 0.8, rawU);
    const driftS = smootherstep(0, 1, rawU);

    const d = engine.renderPath({
      W: rt.W,
      H: rt.H,
      bay: rt.bay,
      boxesA: fromBoxes,
      boxesB: toBoxes,
      kSmin: 92 * waveEnv,
      rBoost: 220 * pillEnv,
      morphBlend,
      waveWeight: 0.88 * waveEnv,
      waveAct: Math.floor(fromStep / 2),
      waveDrift: (driftS - 0.5) * 1.55,
    });
    pathEl.setAttribute("d", d);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const bayEl = bayRef.current;
    const svg = svgRef.current;
    const clipEl = clipPathElRef.current;
    if (!root || !bayEl || !svg || !clipEl) return;

    const rt = runtimeRef.current;
    rt.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rt.reduced) {
      rt.step = 1;
      rt.phase = "hold";
    }

    const measure = () => {
      const rootRect = root.getBoundingClientRect();
      const bayRect = bayEl.getBoundingClientRect();
      const W = Math.max(320, Math.round(rootRect.width));
      const H = Math.max(480, Math.round(rootRect.height));
      const isMobile = W < 880;

      const bay: BayRect = {
        left: Math.round(bayRect.left - rootRect.left),
        top: Math.round(bayRect.top - rootRect.top),
        right: Math.round(bayRect.right - rootRect.left),
        bottom: Math.round(bayRect.bottom - rootRect.top),
      };

      rt.W = W;
      rt.H = H;
      rt.bay = bay;
      rt.isMobile = isMobile;

      const scenes: BoxPrim[][] = [];
      for (let s = 0; s < 6; s++) {
        scenes.push(buildSceneBoxes(s, W, H, bay, isMobile));
      }
      rt.scenes = scenes;

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      clipEl.setAttribute("d", buildDonutClipPath(W, H, bay));
      paintCurrentState();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    ro.observe(bayEl);
    return () => ro.disconnect();
  }, [paintCurrentState]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const rt = runtimeRef.current;
    let rafId = 0;
    let holdTimerId = 0;
    let startTs = 0;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled) return;
      const holdMs = STEP_HOLD_MS[rt.step];
      holdTimerId = window.setTimeout(() => {
        if (cancelled) return;
        if (document.visibilityState === "hidden") {
          scheduleNext();
          return;
        }
        rt.phase = "transition";
        rt.phaseElapsedMs = 0;
        startTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }, holdMs);
    };

    const tick = (ts: number) => {
      if (cancelled) return;
      if (startTs === 0) startTs = ts;
      const dur = STEP_TRANSITION_MS[rt.step];
      rt.phaseElapsedMs = ts - startTs;

      if (rt.phaseElapsedMs >= dur) {
        rafId = 0;
        rt.step = (rt.step + 1) % 6;
        rt.phase = "hold";
        rt.phaseElapsedMs = 0;
        paintCurrentState();
        scheduleNext();
      } else {
        paintCurrentState();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    scheduleNext();

    return () => {
      cancelled = true;
      window.clearTimeout(holdTimerId);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [paintCurrentState]);

  return (
    <div ref={rootRef} className={styles.viewport}>
      {/* Full-viewport single-tone advected fluid SDF + Chladni UI framing the centered content */}
      <svg
        ref={svgRef}
        className={styles.wireSvg}
        viewBox="0 0 1440 900"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path
              ref={clipPathElRef}
              d={ssrInitial.clip}
              clipRule="evenodd"
            />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <path
            ref={contourPathRef}
            d={ssrInitial.d}
            fillRule="evenodd"
          />
        </g>
      </svg>

      {/* The ONE unchanged stationary section dead-centered in the viewport */}
      <div ref={bayRef} className={styles.anchorBay}>
        {children}
      </div>
    </div>
  );
}
