"use client";

import type { ComponentProps, ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./TopBar.module.css";

export interface TopBarProps extends ComponentProps<"header"> {
  title: string;
  /** Có onBack thì hiện nút quay lại */
  onBack?: () => void;
  /** Nút/hành động bên phải */
  actions?: ReactNode;
}

/** Thanh tiêu đề màn con: nút quay lại + tiêu đề + hành động phải. */
export function TopBar({ title, onBack, actions, className, ...props }: TopBarProps) {
  return (
    <header className={cn(styles.bar, className)} {...props}>
      {onBack && (
        <button type="button" className={styles.back} onClick={onBack} aria-label="Quay lại">
          <ChevronLeft aria-hidden="true" />
        </button>
      )}
      <h1 className={styles.title}>{title}</h1>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
