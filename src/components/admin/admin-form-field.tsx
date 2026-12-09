import type { ReactNode } from "react";

type AdminFormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  description?: string;
  error?: string;
  children: ReactNode;
};

export function AdminFormField({
  id,
  label,
  required = false,
  description,
  error,
  children,
}: AdminFormFieldProps) {
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0 space-y-2">
      <label className="block text-sm font-medium text-foreground" htmlFor={id}>
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>
      {children}
      {error ? (
        <p
          aria-live="polite"
          className="text-sm text-destructive"
          id={errorId}
        >
          {error}
        </p>
      ) : (
        description && (
          <p
            className="text-sm text-muted-foreground"
            id={descriptionId}
          >
            {description}
          </p>
        )
      )}
    </div>
  );
}
