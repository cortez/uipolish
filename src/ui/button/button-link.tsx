import { isValidElement, type ComponentProps, type ElementType } from "react";
import styles from "./button.module.css";

export type ButtonLinkProps = ComponentProps<"a"> & {
  variant?: "primary" | "secondary";
  /** Optional router Link component for client-side navigation. */
  as?: ElementType;
  iconOnly?: boolean;
};

export function ButtonLink({
  variant = "secondary",
  as: Link = "a",
  iconOnly,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const isIcon =
    iconOnly ??
    (isValidElement(children) &&
      (children.type === "svg" ||
        (typeof children.type === "function" && /Icon|Mark|Glyph/.test(children.type.name))) &&
      Boolean(props["aria-label"]));

  return (
    <Link
      data-variant={variant}
      data-icon-only={isIcon || undefined}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      <span className={styles.content}>{children}</span>
    </Link>
  );
}
