"use client";

import type { ComponentProps } from "react";
import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./NumPad.module.css";

export type NumPadKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "backspace";

export interface NumPadProps extends Omit<ComponentProps<"div">, "onKeyPress"> {
  onKeyPress: (key: NumPadKey) => void;
  disabled?: boolean;
}

const KEYS: [NumPadKey, string][] = [
  ["1", ""],
  ["2", "ABC"],
  ["3", "DEF"],
  ["4", "GHI"],
  ["5", "JKL"],
  ["6", "MNO"],
  ["7", "PQRS"],
  ["8", "TUV"],
  ["9", "WXYZ"],
];

/**
 * Bàn phím số trong app (nhập PIN / số tiền) khi không muốn bật bàn phím hệ thống.
 * Ô nhập thường nên dùng inputMode="numeric" thay vì component này.
 */
export function NumPad({ onKeyPress, disabled = false, className, ...props }: NumPadProps) {
  const key = (k: NumPadKey, letters: string) => (
    <button
      key={k}
      type="button"
      className={styles.key}
      disabled={disabled}
      onClick={() => onKeyPress(k)}
    >
      <span className={styles.digit}>{k}</span>
      {letters && <span className={styles.letters}>{letters}</span>}
    </button>
  );

  return (
    <div role="group" aria-label="Bàn phím số" className={cn(styles.pad, className)} {...props}>
      {KEYS.map(([k, l]) => key(k, l))}
      <span aria-hidden="true" />
      {key("0", "")}
      <button
        type="button"
        className={styles.action}
        disabled={disabled}
        aria-label="Xoá"
        onClick={() => onKeyPress("backspace")}
      >
        <Delete aria-hidden="true" />
      </button>
    </div>
  );
}
