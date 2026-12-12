import { useId, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import styles from "./FormField.module.css";

export interface FormFieldProps extends InputProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Nội dung phụ bên phải label, ví dụ link "Quên mật khẩu?" */
  labelAction?: ReactNode;
  fieldClassName?: string;
}

/** Pattern: Label + Input + Hint/Error, tự nối id và aria-describedby. */
export function FormField({
  label,
  hint,
  error,
  required,
  labelAction,
  fieldClassName,
  id,
  ...inputProps
}: FormFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn(styles.field, fieldClassName)}>
      <div className={styles.labelRow}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
        {labelAction && <span className={styles.labelAction}>{labelAction}</span>}
      </div>
      <Input
        id={inputId}
        invalid={Boolean(error)}
        required={required}
        aria-describedby={message ? messageId : undefined}
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={cn(styles.message, error && styles.error)}>
          {error && <AlertCircle className={styles.messageIcon} aria-hidden="true" />}
          {message}
        </p>
      )}
    </div>
  );
}
