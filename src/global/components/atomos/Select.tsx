import React, { useId } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  hint?: string;
}

export function Select({
  label,
  options,
  error,
  hint,
  id,
  className = '',
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={`erp-field ${error ? 'erp-field--error' : ''} ${className}`.trim()}>
      {label && (
        <label htmlFor={selectId} className="erp-field__label">
          {label}
        </label>
      )}
      <select id={selectId} className="erp-select" {...rest}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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
