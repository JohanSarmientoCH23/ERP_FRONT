import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="erp-toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`erp-toast erp-toast--${toast.tone}`} role="status">
          <span className="erp-toast__icon" aria-hidden="true">
            {toast.tone === 'success' && <CheckCircle2 size={18} />}
            {toast.tone === 'error' && <AlertCircle size={18} />}
            {(toast.tone === 'warning' || toast.tone === 'info') && <Info size={18} />}
          </span>
          <div className="erp-toast__body">
            <div className="erp-toast__title">{toast.title}</div>
            {toast.message && <div className="erp-toast__message">{toast.message}</div>}
          </div>
          <button
            type="button"
            className="erp-icon-btn"
            onClick={() => dismissToast(toast.id)}
            aria-label="Cerrar notificación"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
