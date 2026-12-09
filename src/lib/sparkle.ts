// Original UI Polish logo sparkle gesture: the 4-point star turns a quarter
// turn while dipping and returning, and two smaller stars swell out of it and
// fold back in on the same breath. Always finishes its cycle without restarting.

export const SPARK_DURATION = 1300;
const TURN = "cubic-bezier(0.45, 0, 0.15, 1)";
const OUT = "cubic-bezier(0.3, 0, 0.25, 1)";
const BACK = "cubic-bezier(0.45, 0, 0.25, 1)";

export function sparkleLogo(root: Element | null) {
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const star = root.querySelector<SVGPathElement>("[data-star]");
  const [a, b] = root.querySelectorAll<SVGPathElement>("[data-spark]");
  if (!star || !a || !b || star.getAnimations().length) return false;

  const turn = (el: Element, delay = 0) =>
    el.animate({ rotate: ["0deg", "90deg"] }, { duration: SPARK_DURATION - delay, delay, easing: TURN });

  turn(star);
  star.animate(
    [
      { scale: "1", translate: "0 0", easing: OUT },
      { scale: "0.6", translate: "-2px 1.5px", offset: 0.45, easing: BACK },
      { scale: "1", translate: "0 0" },
    ],
    { duration: SPARK_DURATION },
  );

  const spark = (el: Element, x: number, y: number, size: number, delay: number) => {
    turn(el, delay);
    el.animate(
      [
        { scale: "0", translate: "0 0", opacity: 0, easing: OUT },
        { scale: `${size}`, translate: `${x}px ${y}px`, opacity: 1, offset: 0.5, easing: BACK },
        { scale: "0", translate: "0 0", opacity: 0 },
      ],
      { duration: SPARK_DURATION - delay, delay, fill: "backwards" },
    );
  };

  spark(a, 5.5, -6, 0.36, 0);
  spark(b, 6.5, 4, 0.26, 60);
  return true;
}
