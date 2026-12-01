import { useState } from 'react';
import { Gem, Lock, ShieldCheck, X } from 'lucide-react';
import { BootstrapForm } from '../components/BootstrapForm';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';

export function AuthGatewayPage() {
  const { login, bootstrapAdmin, expiredNotice, clearExpiredNotice } = useAuth();
  const [mode, setMode] = useState<'login' | 'bootstrap'>('login');

  return (
    <div className="erp-auth-layout">
      <div className="erp-auth-ambient" aria-hidden="true" />

      <div className={`erp-auth-card ${mode === 'bootstrap' ? 'erp-auth-card--wide' : ''}`.trim()}>
        <div className="erp-auth-brand">
          <div className="erp-auth-brand__icon" aria-hidden="true">
            <Gem size={26} />
          </div>
          <div>
            <span className="erp-auth-brand__eyebrow">GOLDINVESTING · SUITE EMPRESARIAL</span>
            <h1 className="erp-auth-brand__title">ERP Minero</h1>
          </div>
        </div>

        <div className="erp-auth-tabs" role="tablist" aria-label="Modo de acceso">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`erp-auth-tab ${mode === 'login' ? 'erp-auth-tab--active' : ''}`.trim()}
            onClick={() => setMode('login')}
          >
            <Lock size={15} />
            <span>Acceso Corporativo</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bootstrap'}
            className={`erp-auth-tab ${mode === 'bootstrap' ? 'erp-auth-tab--active' : ''}`.trim()}
            onClick={() => setMode('bootstrap')}
          >
            <ShieldCheck size={15} />
            <span>Bootstrap Inicial</span>
          </button>
        </div>

        {expiredNotice && (
          <div className="erp-alert erp-alert--gold" role="status">
            <span>{expiredNotice}</span>
            <button
              type="button"
              className="erp-icon-btn"
              onClick={clearExpiredNotice}
              aria-label="Descartar aviso"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {mode === 'login' ? (
          <LoginForm
            onSubmit={login}
            onSwitchToBootstrap={() => setMode('bootstrap')}
          />
        ) : (
          <BootstrapForm
            onSubmit={bootstrapAdmin}
            onSwitchToLogin={() => setMode('login')}
          />
        )}
      </div>
    </div>
  );
}
