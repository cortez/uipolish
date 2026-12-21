import { isValidElement, type ComponentProps, type ElementType } from "react";
import styles from "./button.module.css";

export type ButtonLinkProps = ComponentProps<"a"> & {
  variant?: "primary" | "secondary";
  /** Optional router Link component for client-side navigation. */
  as?: ElementType;
};

export function ButtonLink({
  variant = "secondary",
  as: Link = "a",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const iconOnly =
    isValidElement(children) &&
    (typeof children.type !== "string" || children.type === "svg") &&
    Boolean(props["aria-label"]);

  return (
    <Link
      data-variant={variant}
      data-icon-only={iconOnly || undefined}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      <span className={styles.content}>{children}</span>
    </Link>
  );
}
