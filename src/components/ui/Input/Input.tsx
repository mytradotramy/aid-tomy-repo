import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./Input.module.css";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  size?: InputSize;
  invalid?: boolean;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export function Input({
  size = "md",
  invalid = false,
  leftIcon,
  rightSlot,
  disabled,
  className,
  ...props
}: InputProps) {
  return (
    <div
      className={cn(
        styles.wrapper,
        styles[size],
        invalid && styles.invalid,
        disabled && styles.disabled,
        className,
      )}
    >
      {leftIcon && (
        <span className={styles.leftIcon} aria-hidden="true">
          {leftIcon}
        </span>
      )}
      <input
        className={styles.input}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        {...props}
      />
      {rightSlot && <span className={styles.rightSlot}>{rightSlot}</span>}
    </div>
  );
}
