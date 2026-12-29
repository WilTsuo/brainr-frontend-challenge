import type { ReactNode } from 'react';

interface FieldLayoutProps {
  label: string;
  error?: string;
  errorId: string;
  children: ReactNode;
}

export function FieldLayout({ label, error, errorId, children }: FieldLayoutProps) {
  return (
    <div className="field">
      <label>
        {label}
        {children}
      </label>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
