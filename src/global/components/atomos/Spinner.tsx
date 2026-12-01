export interface SpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Spinner({ label = 'Cargando...', size = 'md' }: SpinnerProps) {
  return (
    <div className="erp-spinner-box" role="status" aria-live="polite">
      <span className={`erp-spinner erp-spinner--${size}`} aria-hidden="true" />
      {label && <span className="erp-spinner-box__label">{label}</span>}
    </div>
  );
}
