import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import styles from "./TransactionItem.module.css";

export interface TransactionItemProps extends ComponentProps<"div"> {
  date: string;
  name: string;
  reference?: string;
  /** Số dương = tiền vào (màu success), số âm = tiền ra */
  amount: number;
}

/** Một dòng lịch sử giao dịch: ngày, đối tác, mã tham chiếu, số tiền có dấu. */
export function TransactionItem({
  date,
  name,
  reference,
  amount,
  className,
  ...props
}: TransactionItemProps) {
  const incoming = amount > 0;
  return (
    <div className={cn(styles.item, className)} {...props}>
      <div className={styles.info}>
        <span className={styles.meta}>{date}</span>
        <span className={styles.name}>{name}</span>
        {reference && <span className={styles.meta}>{reference}</span>}
      </div>
      <span className={cn(styles.amount, incoming && styles.incoming)}>
        {incoming ? "+" : ""}
        {amount.toLocaleString("vi-VN")}
      </span>
    </div>
  );
}
