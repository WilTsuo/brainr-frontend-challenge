import type { ReactNode } from 'react';
import { FieldError } from './FieldError';
import './field.scss';

interface FieldLayoutProps {
  label: string;
  inputId: string;
  error?: string;
  errorId: string;
  children: ReactNode;
}

export function FieldLayout({ label, inputId, error, errorId, children }: FieldLayoutProps) {
  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      {children}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
