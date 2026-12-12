import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./DetailRow.module.css";

export type DetailRowLayout = "inline" | "stacked";

export interface DetailRowProps extends ComponentProps<"div"> {
  label: string;
  value: ReactNode;
  /** inline: nhãn trái – giá trị phải; stacked: nhãn trên – giá trị dưới */
  layout?: DetailRowLayout;
}

/** Một dòng thông tin dạng nhãn – giá trị (màn xem lại / chi tiết giao dịch). */
export function DetailRow({ label, value, layout = "inline", className, ...props }: DetailRowProps) {
  return (
    <div className={cn(styles.row, styles[layout], className)} {...props}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );
}
