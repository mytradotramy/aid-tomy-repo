"use client";

import { useState, type ComponentProps } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./AccountCard.module.css";

export interface AccountCardProps extends ComponentProps<"section"> {
  accountNumber: string;
  balance: number;
  currency?: string;
  /** Mặc định ẩn số dư */
  defaultHidden?: boolean;
}

/** Thẻ kính mờ trên màn chính: số tài khoản (copy được) + số dư (ẩn/hiện). */
export function AccountCard({
  accountNumber,
  balance,
  currency = "VND",
  defaultHidden = true,
  className,
  ...props
}: AccountCardProps) {
  const [hidden, setHidden] = useState(defaultHidden);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard bị chặn (http, iframe): bỏ qua */
    }
  };

  return (
    <section aria-label="Tài khoản" className={cn(styles.card, className)} {...props}>
      <div className={styles.field}>
        <span className={styles.label}>Số tài khoản</span>
        <div className={styles.valueRow}>
          <span className={styles.account}>{accountNumber}</span>
          <button
            type="button"
            className={styles.iconButton}
            onClick={copy}
            aria-label={copied ? "Đã sao chép" : "Sao chép số tài khoản"}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div className={styles.field}>
        <span className={styles.label}>Số dư</span>
        <div className={styles.valueRow}>
          <span className={styles.balance} aria-live="polite">
            {hidden ? "*********" : `${balance.toLocaleString("vi-VN")} ${currency}`}
          </span>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => setHidden((h) => !h)}
            aria-label={hidden ? "Hiện số dư" : "Ẩn số dư"}
            aria-pressed={!hidden}
          >
            {hidden ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
