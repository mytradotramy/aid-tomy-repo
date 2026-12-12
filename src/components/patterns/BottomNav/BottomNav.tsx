"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./BottomNav.module.css";

export interface BottomNavItem {
  value: string;
  label: string;
  icon: ReactNode;
  /** Nút nổi màu brand ở giữa (ví dụ "Quét QR") */
  featured?: boolean;
}

export interface BottomNavProps extends ComponentProps<"nav"> {
  items: BottomNavItem[];
  value: string;
  onValueChange: (value: string) => void;
}

/** Thanh tab dưới cùng của app; tab đang chọn có vạch brand phía trên. */
export function BottomNav({ items, value, onValueChange, className, ...props }: BottomNavProps) {
  return (
    <nav aria-label="Điều hướng chính" className={cn(styles.nav, className)} {...props}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            className={cn(styles.item, active && styles.active, item.featured && styles.featured)}
            aria-current={active ? "page" : undefined}
            onClick={() => onValueChange(item.value)}
          >
            <span className={styles.icon} aria-hidden="true">
              {item.icon}
            </span>
            <span className={styles.label}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
