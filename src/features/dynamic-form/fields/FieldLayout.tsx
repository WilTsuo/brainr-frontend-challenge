import type { ReactNode } from 'react';
import { FieldError } from './FieldError';
import './field.scss';

interface FieldLayoutProps {
  label: string;
  isRequired: boolean;
  inputId: string;
  error?: string;
  errorId: string;
  children: ReactNode;
}

export function FieldLayout({ label, isRequired, inputId, error, errorId, children }: FieldLayoutProps) {
  return (
    <div className="field">
      <label htmlFor={inputId} className={isRequired ? 'label-required' : undefined}>
        {label}
      </label>
      {children}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
