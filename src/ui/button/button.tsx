import { isValidElement, type ComponentProps } from "react";
import styles from "./button.module.css";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary";
};

export function Button({
  variant = "secondary",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const iconOnly =
    isValidElement(children) &&
    (typeof children.type !== "string" || children.type === "svg") &&
    Boolean(props["aria-label"]);

  return (
    <button
      type={type}
      data-variant={variant}
      data-icon-only={iconOnly || undefined}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      <span className={styles.content}>{children}</span>
    </button>
  );
}
