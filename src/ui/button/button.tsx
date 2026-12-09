"use client";

import { isValidElement, type ComponentProps } from "react";
import { TextMorph } from "../text-morph/text-morph";
import styles from "./button.module.css";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const iconOnly =
    isValidElement(children) && (typeof children.type !== "string" || children.type === "svg") && Boolean(props["aria-label"]);

  return (
    <button
      type={type}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      <span className={styles.content}>{typeof children === "string" ? <TextMorph>{children}</TextMorph> : children}</span>
    </button>
  );
}
