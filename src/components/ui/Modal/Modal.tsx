"use client";

import type { ComponentProps, ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./Modal.module.css";

export type ModalSize = "sm" | "md" | "lg";

/** Root — điều khiển trạng thái mở/đóng (open, onOpenChange, defaultOpen). */
export const Modal = Dialog.Root;
/** Trigger — dùng `asChild` để bọc Button của hệ thống. */
export const ModalTrigger = Dialog.Trigger;
/** Close — dùng `asChild` để bọc Button của hệ thống. */
export const ModalClose = Dialog.Close;

export interface ModalContentProps
  extends Omit<ComponentProps<typeof Dialog.Content>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  size?: ModalSize;
  footer?: ReactNode;
  hideCloseButton?: boolean;
  /** Phần tử chứa portal (mặc định document.body). Dùng để mở modal bên trong một khung, ví dụ khung điện thoại. */
  container?: HTMLElement | null;
}

export function ModalContent({
  title,
  description,
  size = "md",
  footer,
  hideCloseButton = false,
  container,
  className,
  children,
  ...props
}: ModalContentProps) {
  return (
    <Dialog.Portal container={container}>
      <Dialog.Overlay className={styles.overlay} />
      <Dialog.Content className={cn(styles.content, styles[size], className)} {...props}>
        <div className={styles.header}>
          <Dialog.Title className={styles.title}>{title}</Dialog.Title>
          {description ? (
            <Dialog.Description className={styles.description}>{description}</Dialog.Description>
          ) : (
            <Dialog.Description className={styles.srOnly}>{title}</Dialog.Description>
          )}
        </div>
        {children && <div className={styles.body}>{children}</div>}
        {footer && <div className={styles.footer}>{footer}</div>}
        {!hideCloseButton && (
          <Dialog.Close className={styles.closeButton} aria-label="Đóng">
            <X aria-hidden="true" />
          </Dialog.Close>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
