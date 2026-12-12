import { clsx, type ClassValue } from "clsx";

/** Gộp className có điều kiện. Ví dụ: cn(styles.root, isActive && styles.active, className) */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
