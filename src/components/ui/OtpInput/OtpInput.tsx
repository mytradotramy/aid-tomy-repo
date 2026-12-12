"use client";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import styles from "./OtpInput.module.css";

export interface OtpInputProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "maxLength"> {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  invalid?: boolean;
}

/**
 * Ô nhập mã PIN/OTP dạng ô rời, hiển thị chấm (che số).
 * ponytail: một <input> thật trong suốt phủ lên các ô — đủ cho bàn phím, dán, autofill OTP;
 * không hỗ trợ đặt con trỏ giữa chuỗi. Cần sửa từng ô thì tách thành N input.
 */
export function OtpInput({
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  invalid = false,
  disabled,
  className,
  ...props
}: OtpInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;

  return (
    <div className={cn(styles.root, invalid && styles.invalid, disabled && styles.disabled, className)}>
      <input
        className={styles.input}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={length}
        value={current}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, length);
          setInner(next);
          onValueChange?.(next);
        }}
        {...props}
      />
      {Array.from({ length }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn(
            styles.cell,
            i < current.length && styles.filled,
            i === Math.min(current.length, length - 1) && styles.active,
          )}
        />
      ))}
    </div>
  );
}
