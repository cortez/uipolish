import type { ComponentProps } from "react";
import styles from "./icons.module.css";

export type IconName = "copy" | "check";

export function Icon({
  name,
  className,
  ...props
}: Omit<ComponentProps<"svg">, "name"> & { name: IconName }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-icon={name}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      {...props}
    >
      {name === "copy" ? (
        <>
          <path d="M9.25 2.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9.25" />
          <rect x="5.25" y="5.25" width="8" height="8" rx="1.75" />
        </>
      ) : (
        <path d="M3.75 8.25 L6.75 11.25 L12.75 5.25" />
      )}
    </svg>
  );
}
