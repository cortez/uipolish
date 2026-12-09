import type { ComponentProps } from "react";

const U =
  "M0 1.75A1.75 1.75 0 0 1 1.75 0H4.25A1.75 1.75 0 0 1 6 1.75V11A3 3 0 0 0 12 11V1.75A1.75 1.75 0 0 1 13.75 0H16.25A1.75 1.75 0 0 1 18 1.75V10.5A9 9 0 0 1 0 10.5Z";
export const STAR = "M38.5 1.75Q39.28 8.98 46.25 9.75Q39.28 10.53 38.5 17.75Q37.73 10.53 30.75 9.75Q37.73 8.98 38.5 1.75Z";

export function Logo({ height = 20, style, ...props }: ComponentProps<"svg"> & { height?: number }) {
  return (
    <svg
      viewBox="0 0 48 19.5"
      width={(height * 48) / 19.5}
      height={height}
      fill="currentColor"
      style={{ display: "block", overflow: "visible", ...style }}
      {...props}
    >
      <path d={U} />
      <rect x="21" width="6" height="19.5" rx="1.75" />
      <g stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round">
        <path d={STAR} data-star="" />
        <path d={STAR} data-spark="" opacity="0" />
        <path d={STAR} data-spark="" opacity="0" />
      </g>
    </svg>
  );
}
