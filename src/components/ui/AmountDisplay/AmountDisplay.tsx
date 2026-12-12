import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import styles from "./AmountDisplay.module.css";

export interface AmountDisplayProps extends ComponentProps<"div"> {
  amount: number;
  currency?: string;
  /** Nhãn phía trên, ví dụ "Số tiền chuyển" */
  label?: string;
  /** Số tiền bằng chữ, ví dụ "Năm trăm nghìn đồng" */
  inWords?: string;
}

/** Số tiền lớn kèm đơn vị và dòng đọc bằng chữ. */
export function AmountDisplay({
  amount,
  currency = "VND",
  label,
  inWords,
  className,
  ...props
}: AmountDisplayProps) {
  return (
    <div className={cn(styles.root, className)} {...props}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.figure}>
        <span className={styles.amount}>{amount.toLocaleString("vi-VN")}</span>
        <span className={styles.currency}>{currency}</span>
      </div>
      {inWords && <span className={styles.inWords}>{inWords}</span>}
    </div>
  );
}
