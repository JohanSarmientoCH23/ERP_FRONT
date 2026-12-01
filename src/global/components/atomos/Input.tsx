import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  rightAdornment?: React.ReactNode;
}

export function Input({
  label,
  hint,
  error,
  rightAdornment,
  id,
  className = '',
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={`erp-field ${error ? 'erp-field--error' : ''} ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="erp-field__label">
          {label}
        </label>
      )}
      <div className="erp-field__control-wrap">
        <input id={inputId} className="erp-input" {...rest} />
        {rightAdornment && <div className="erp-field__adornment">{rightAdornment}</div>}
      </div>
      {error ? (
        <span className="erp-field__error" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="erp-field__hint">{hint}</span>
      )}
    </div>
  );
}
