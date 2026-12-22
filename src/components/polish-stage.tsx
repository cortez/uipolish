"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  BLOCK_COUNT,
  type BoxPrim,
  FullViewportContourEngine,
  buildSceneBoxes,
  renderExactBoxesPath,
} from "./wireframe-scenes";
import styles from "./polish-stage.module.css";

/* Critically damped spring settle: f(t) = 1 - (1 + w*t) * e^(-w*t), normalized to [0, 1]. */
const SPRING_W = 6.4;
const SPRING_NORM = 1 / (1 - (1 + SPRING_W) * Math.exp(-SPRING_W));

function easeOrganicSettle(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return (1 - (1 + SPRING_W * t) * Math.exp(-SPRING_W * t)) * SPRING_NORM;
}

/* Poised, unhurried 3-act cadence (0% CPU during resting holds):
   0 (Rough Dashboard)    --[1180ms organic spring polish]------> 1 (Polished Dashboard)
   1 (Polished Dashboard) --[2100ms sweeping dual-harmonic tide]-> 2 (Rough Marketing Page)
   2 (Rough Marketing)    --[1180ms organic spring polish]------> 3 (Polished Marketing Page)
   3 (Polished Marketing) --[2100ms sweeping dual-harmonic tide]-> 4 (Rough 3-Pane Studio)
   4 (Rough Studio)       --[1180ms organic spring polish]------> 5 (Polished 3-Pane Studio)
   5 (Polished Studio)    --[2100ms sweeping dual-harmonic tide]-> 0 (Rough Dashboard) */
const STEP_HOLD_MS = [1350, 2600, 1350, 2600, 1350, 2600] as const;
const STEP_TRANSITION_MS = [1180, 2100, 1180, 2100, 1180, 2100] as const;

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

export function PolishStage() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const contourPathRef = useRef<SVGPathElement | null>(null);
  const engineRef = useRef<FullViewportContourEngine | null>(null);

  const ssrInitial = useMemo(() => {
    const boxes = buildSceneBoxes(1, 1440, 760);
    return renderExactBoxesPath(boxes);
  }, []);

  const runtimeRef = useRef<{
    W: number;
    H: number;
    reduced: boolean;
    step: number;
    phase: "hold" | "transition";
    phaseElapsedMs: number;
    scenes: BoxPrim[][];
    scratchBoxes: BoxPrim[];
  }>({
    W: 1440,
    H: 760,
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

    const fromStep = rt.step;

    if (rt.phase === "hold" || rt.reduced) {
      pathEl.setAttribute("d", renderExactBoxesPath(rt.scenes[fromStep]));
      return;
    }

    if (!engineRef.current) {
      engineRef.current = new FullViewportContourEngine();
    }
    const engine = engineRef.current;
    const toStep = (fromStep + 1) % 6;
    const dur = STEP_TRANSITION_MS[fromStep];
    const rawU = clamp01(rt.phaseElapsedMs / dur);
    const fromBoxes = rt.scenes[fromStep];
    const toBoxes = rt.scenes[toStep];
    const isPolishPass = fromStep % 2 === 0;

    if (isPolishPass) {
      // Rough UI -> Polished UI: fluid critically damped spring cascade with gentle
      // organic surface-tension breath as containers settle into alignment.
      for (let i = 0; i < BLOCK_COUNT; i++) {
        const a = fromBoxes[i];
        const b = toBoxes[i];
        const dly = Math.min(0.24, b.delay);
        const u = easeOrganicSettle(windowProgress(rawU, dly, 1));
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
      const kScale = rt.W < 760 ? 0.65 : 1;

      const d = engine.renderPath({
        W: rt.W,
        H: rt.H,
        boxesA: rt.scratchBoxes,
        boxesB: null,
        kSmin: 18 * kScale * bell2,
        rBoost: 14 * bell2,
        morphBlend: 0,
        waveWeight: 0.08 * bell2,
        waveAct: Math.floor(fromStep / 2),
        waveDrift: (smootherstep(0, 1, rawU) - 0.5) * 0.85,
      });
      pathEl.setAttribute("d", d);
      return;
    }

    // Polished Page -> Next Page Archetype:
    // Sweeping dual-harmonic Chladni organic wave dissolves the outgoing layout into
    // interconnected silk ribbons and coalesces the incoming architecture behind the tide.
    const pillEnv =
      smootherstep(0, 0.22, rawU) * (1 - smootherstep(0.78, 1, rawU));
    const waveEnv =
      smootherstep(0.04, 0.36, rawU) * (1 - smootherstep(0.64, 0.96, rawU));
    const morphBlend = smootherstep(0.16, 0.84, rawU);
    const driftS = smootherstep(0, 1, rawU);

    const d = engine.renderPath({
      W: rt.W,
      H: rt.H,
      boxesA: fromBoxes,
      boxesB: toBoxes,
      kSmin: 104 * waveEnv,
      rBoost: 240 * pillEnv,
      morphBlend,
      waveWeight: 0.86 * waveEnv,
      waveAct: Math.floor(fromStep / 2),
      waveDrift: (driftS - 0.5) * 1.85,
      sweepSpread: 0.28,
    });
    pathEl.setAttribute("d", d);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;

    const rt = runtimeRef.current;
    rt.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rt.reduced) {
      rt.step = 1;
      rt.phase = "hold";
    }

    const measure = () => {
      const rootRect = root.getBoundingClientRect();
      const W = Math.max(260, Math.round(rootRect.width));
      const H = Math.max(280, Math.round(rootRect.height));

      rt.W = W;
      rt.H = H;

      const scenes: BoxPrim[][] = [];
      for (let s = 0; s < 6; s++) {
        scenes.push(buildSceneBoxes(s, W, H));
      }
      rt.scenes = scenes;

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      paintCurrentState();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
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
    <div ref={rootRef} className={styles.stage}>
      <svg
        ref={svgRef}
        className={styles.wireSvg}
        viewBox="0 0 1440 760"
        aria-hidden="true"
      >
        <path
          ref={contourPathRef}
          d={ssrInitial}
          fillRule="evenodd"
        />
      </svg>
    </div>
  );
}
