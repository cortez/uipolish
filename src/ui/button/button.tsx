import { isValidElement, type ComponentProps } from "react";
import styles from "./button.module.css";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary";
  iconOnly?: boolean;
};

export function Button({
  variant = "secondary",
  type = "button",
  iconOnly,
  className,
  children,
  ...props
}: ButtonProps) {
  const isIcon =
    iconOnly ??
    (isValidElement(children) &&
      (children.type === "svg" ||
        (typeof children.type === "function" && /Icon|Mark|Glyph/.test(children.type.name))) &&
      Boolean(props["aria-label"]));

  return (
    <button
      type={type}
      data-variant={variant}
      data-icon-only={isIcon || undefined}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      <span className={styles.content}>{children}</span>
    </button>
  );
}
