"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { Kbd } from "../kbd/kbd";
import styles from "./rail-tooltip.module.css";

const OPEN_DELAY = 500;
const WARM_WINDOW = 300;

type Payload = { label: string; shortcut?: string };

type RailContext = {
  handle: ReturnType<typeof BaseTooltip.createHandle<Payload>>;
  orientation: "vertical" | "horizontal";
  container: HTMLElement | null;
};

const Context = createContext<RailContext | null>(null);

function token(el: Element, name: string, fallback: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

function ms(value: string) {
  return value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
}

const taken = new WeakSet<object>();

function BeforeResize({
  label,
  shortcut,
  positioner,
  boxRef,
}: {
  label?: string;
  shortcut?: string;
  positioner: HTMLElement | null;
  boxRef: { current: { width: number; height: number } | null };
}) {
  useLayoutEffect(() => {
    const popup = positioner?.firstElementChild;
    if (!popup || taken.has(boxRef)) return;
    taken.add(boxRef);
    queueMicrotask(() => taken.delete(boxRef));
    const { width, height } = popup.getBoundingClientRect();
    boxRef.current = width > 0 ? { width, height } : null;
    popup.getAnimations().forEach((a) => a.id === "resize" && a.cancel());
  }, [label, shortcut, positioner, boxRef]);
  return null;
}

function RailTooltip() {
  const rail = useContext(Context)!;
  const [gliding, setGliding] = useState(false);
  const open = useRef(false);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const [positioner, setPositioner] = useState<HTMLDivElement | null>(null);
  const before = useRef<{ width: number; height: number } | null>(null);
  useEffect(() => {
    if (!positioner || !gliding) return;
    const read = () => {
      const computed = getComputedStyle(positioner);
      return {
        x: parseFloat(computed.left) || 0,
        y: parseFloat(computed.top) || 0,
        width: parseFloat(positioner.style.getPropertyValue("--positioner-width")) || 0,
        height: parseFloat(positioner.style.getPropertyValue("--positioner-height")) || 0,
      };
    };
    let last = read();
    const observer = new MutationObserver(() => {
      const next = read();
      const moved = next.x !== last.x || next.y !== last.y;
      const resized = next.width > 0 && (next.width !== last.width || next.height !== last.height);
      if (!moved && !resized) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const timing = {
        duration: ms(token(positioner, "--ui-dur-glide", "320ms")),
        easing: token(positioner, "--ui-ease-glide", "ease-out"),
        fill: "backwards" as const,
      };
      if (moved) {
        const flying = positioner.getBoundingClientRect();
        positioner.getAnimations().forEach((a) => a.id === "glide" && a.cancel());
        const landed = positioner.getBoundingClientRect();
        const from = `${last.x - next.x + flying.left - landed.left}px ${last.y - next.y + flying.top - landed.top}px`;
        if (!still) positioner.animate([{ translate: from }, { translate: "0px 0px" }], { id: "glide", ...timing });
      }
      const popup = positioner.firstElementChild;
      const from = before.current;
      if (resized) before.current = null;
      if (resized && from && popup && !still) {
        popup.animate(
          [
            { width: `${from.width}px`, height: `${from.height}px` },
            { width: `${next.width}px`, height: `${next.height}px` },
          ],
          { id: "resize", ...timing },
        );
      }
      last = next;
    });
    observer.observe(positioner, { attributes: true, attributeFilter: ["style"] });
    return () => observer.disconnect();
  }, [positioner, gliding]);

  return (
    <BaseTooltip.Root
      handle={rail.handle}
      onOpenChange={(next) => {
        open.current = next;
        cancelAnimationFrame(frame.current);
        if (next)
          frame.current = requestAnimationFrame(() => {
            frame.current = requestAnimationFrame(() => setGliding(true));
          });
      }}
      onOpenChangeComplete={(done) => {
        if (!done && !open.current) setGliding(false);
      }}
    >
      {({ payload }) => (
        <BaseTooltip.Portal container={rail.container ?? undefined}>
          <BaseTooltip.Positioner
            ref={setPositioner}
            className={styles.positioner}
            side={rail.orientation === "vertical" ? "inline-end" : "top"}
            sideOffset={8}
            collisionPadding={8}
            data-glide={gliding || undefined}
          >
            <BaseTooltip.Popup className={styles.tooltip} aria-hidden="true">
              <BaseTooltip.Viewport className={styles.viewport}>
                <BeforeResize label={payload?.label} shortcut={payload?.shortcut} positioner={positioner} boxRef={before} />
                {payload && (
                  <span className={styles.tip}>
                    <span className={styles.tipLabel}>{payload.label}</span>
                    {payload.shortcut && (
                      <Kbd className={styles.tipKbd} keys={["mod", payload.shortcut]} variant="plain" size="sm" />
                    )}
                  </span>
                )}
              </BaseTooltip.Viewport>
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );
}

type RailTooltipGroupProps = {
  root?: HTMLElement | null;
  orientation?: "vertical" | "horizontal";
  children: ReactNode;
};

/** One gliding tooltip shared across collapsed sidebar icons. */
export function RailTooltipGroup({ root = null, orientation = "vertical", children }: RailTooltipGroupProps) {
  const [handle] = useState(() => BaseTooltip.createHandle<Payload>());
  const container = root?.closest<HTMLElement>("dialog[open], [data-theme]") ?? null;
  return (
    <Context.Provider value={{ handle, orientation, container }}>
      <BaseTooltip.Provider delay={OPEN_DELAY} timeout={WARM_WINDOW}>
        {children}
        <RailTooltip />
      </BaseTooltip.Provider>
    </Context.Provider>
  );
}

type RailTooltipTriggerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactElement;
};

export function RailTooltipTrigger({ label, shortcut, disabled = false, children, ...props }: RailTooltipTriggerProps) {
  const rail = useContext(Context);
  const handle = rail?.handle;
  useEffect(() => {
    if (disabled) handle?.close();
  }, [disabled, handle]);
  if (!rail) return children;
  return (
    <BaseTooltip.Trigger
      {...props}
      handle={rail.handle}
      payload={{ label, shortcut }}
      delay={OPEN_DELAY}
      disabled={disabled}
      render={children}
      data-rail-item=""
    />
  );
}
