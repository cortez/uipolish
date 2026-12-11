"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { sparkleLogo } from "@/lib/sparkle";
import { TextMorph } from "@/ui/text-morph/text-morph";
import styles from "./polish-agent.module.css";

const ORB = 40;
const STOPS = [
  { key: "title", selector: "header h1", padX: 5, padY: 4, before: "14/21 · +0.01em", after: "14/21 · balance" },
  { key: "button", selector: "main > div > button", padX: 4, padY: 4, before: "40px · R4", after: "40px · R20" },
  { key: "footer", selector: "footer", padX: 5, padY: 4, before: "28px · 3.1:1", after: "28px · 7.4:1 AA" },
] as const;

interface AgentState {
  visible: boolean;
  animate: boolean;
  docking: boolean;
  showTag: boolean;
  tag: string;
  orbX: number;
  orbY: number;
  reticle: { visible: boolean; x: number; y: number; w: number; h: number };
}

const INITIAL: AgentState = {
  visible: false,
  animate: false,
  docking: false,
  showTag: false,
  tag: STOPS[0].before,
  orbX: 0,
  orbY: 0,
  reticle: { visible: false, x: 0, y: 0, w: 0, h: 0 },
};

/**
 * Self-contained live polish pass: glides the logo in a 1px hot-pink circle
 * beside each real homepage element, adjusts it into alignment while morphing
 * the spec readout, and docks smoothly back into the header logo.
 */
export function PolishAgent({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<AgentState>(INITIAL);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const logo = stage.querySelector<SVGSVGElement>("header > svg");
    const targets = STOPS.map((s) => stage.querySelector<HTMLElement>(s.selector));
    if (!logo || targets.some((t) => !t)) return;

    const timers: number[] = [];
    const rafs: number[] = [];
    let active = true;

    const after = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    const finish = (sparkle: boolean) => {
      if (!active) return;
      active = false;
      timers.forEach((id) => window.clearTimeout(id));
      rafs.forEach((id) => window.cancelAnimationFrame(id));
      stage.removeAttribute("data-active");
      stage.removeAttribute("data-roaming");
      for (const s of STOPS) stage.removeAttribute(`data-fix-${s.key}`);
      setState(INITIAL);
      if (sparkle) sparkleLogo(stage.querySelector("header"));
    };

    const interrupt = () => finish(false);
    stage.addEventListener("pointerdown", interrupt, true);
    stage.addEventListener("keydown", interrupt, true);

    const origin = stage.getBoundingClientRect();
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height, right: r.right - origin.left };
    };

    const logoBox = box(logo);
    const homeX = logoBox.left + logoBox.width / 2 - ORB / 2;
    const homeY = logoBox.top + logoBox.height / 2 - ORB / 2;
    const narrow = window.innerWidth <= 520;
    const beside = (right: number) => (narrow ? Math.min(right - ORB / 2, origin.width - ORB) : right + 12);

    // Measure clean targets before applying raw starting states (zero initial transition).
    const boxes = targets.map((el) => box(el!));
    stage.setAttribute("data-roaming", "true");
    for (const s of STOPS) stage.setAttribute(`data-fix-${s.key}`, "raw");

    setState({ ...INITIAL, visible: true, orbX: homeX, orbY: homeY });
    rafs.push(
      requestAnimationFrame(() =>
        rafs.push(
          requestAnimationFrame(() => {
            stage.setAttribute("data-active", "true");
            setState((prev) => ({ ...prev, animate: true }));
          }),
        ),
      ),
    );

    // Data-driven choreography across the 3 stops.
    let t = 260;
    STOPS.forEach((stop, i) => {
      const b = boxes[i];
      const ret = { visible: true, x: b.left - stop.padX, y: b.top - stop.padY, w: b.width + stop.padX * 2, h: b.height + stop.padY * 2 };

      after(t, () =>
        setState((prev) => ({
          ...prev,
          orbX: beside(b.right),
          orbY: b.top + b.height / 2 - ORB / 2,
          tag: stop.before,
          reticle: { ...prev.reticle, visible: false },
        })),
      );
      after(t + 380, () => setState((prev) => ({ ...prev, showTag: true, reticle: ret })));
      after(t + 700, () => {
        stage.setAttribute(`data-fix-${stop.key}`, "clean");
        setState((prev) => ({ ...prev, tag: stop.after }));
      });

      t += 1380;
    });

    // Return home, dissolve circle, bloom native 20px logo, then swap cleanly & sparkle.
    after(t, () =>
      setState((prev) => ({ ...prev, showTag: false, orbX: homeX, orbY: homeY, reticle: { ...prev.reticle, visible: false } })),
    );
    after(t + 360, () => setState((prev) => ({ ...prev, docking: true })));
    after(t + 880, () => finish(true));

    return () => {
      stage.removeEventListener("pointerdown", interrupt, true);
      stage.removeEventListener("keydown", interrupt, true);
      finish(false);
    };
  }, []);

  const orbStyle = { "--x": `${state.orbX}px`, "--y": `${state.orbY}px` } as CSSProperties;
  const reticleStyle = {
    "--x": `${state.reticle.x}px`,
    "--y": `${state.reticle.y}px`,
    "--w": `${state.reticle.w}px`,
    "--h": `${state.reticle.h}px`,
  } as CSSProperties;

  return (
    <div ref={stageRef} className={styles.stage}>
      {state.visible && (
        <>
          <div className={styles.reticle} data-visible={state.reticle.visible} aria-hidden="true" style={reticleStyle} />
          <div
            className={styles.orb}
            data-animate={state.animate}
            data-docking={state.docking}
            aria-hidden="true"
            style={orbStyle}
          >
            <span className={styles.orbInner}>
              <Logo height={20} />
            </span>
            <span className={styles.orbTag} data-show={state.showTag}>
              <TextMorph>{state.tag}</TextMorph>
            </span>
          </div>
        </>
      )}
      {children}
    </div>
  );
}
