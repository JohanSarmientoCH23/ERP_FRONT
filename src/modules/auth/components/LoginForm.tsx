import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, LogIn } from 'lucide-react';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { env } from '../../../services/config/env';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { LoginRequestDto } from '../types/api';

export interface LoginFormProps {
  onSubmit: (payload: LoginRequestDto) => Promise<unknown>;
  onSwitchToBootstrap: () => void;
}

export function LoginForm({ onSubmit, onSwitchToBootstrap }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Ingresa tu correo corporativo y contraseña.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No fue posible iniciar sesión.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="erp-stack-md" noValidate>
      {error && (
        <div className="erp-alert erp-alert--danger" role="alert">
          {error}
        </div>
      )}

      <Input
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        placeholder="admin@goldinvesting.co"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        label="Contraseña"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        placeholder="••••••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        rightAdornment={
          <button
            type="button"
            className="erp-icon-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
      />

      {env.demoAccess && (
        <div className="erp-demo-hint">
          <div className="erp-demo-hint__header">
            <KeyRound size={14} />
            <span>Acceso rápido de desarrollo</span>
          </div>
          <button
            type="button"
            className="erp-link-btn"
            onClick={() => {
              setEmail('admin@goldinvesting.co');
              setPassword('Admin12345!');
            }}
          >
            Autocompletar admin@goldinvesting.co
          </button>
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        isLoading={isSubmitting}
        leftIcon={<LogIn size={18} />}
      >
        Iniciar Sesión
      </Button>

      <div className="erp-auth-switch">
        <span>¿Primera ejecución sin usuarios en base de datos?</span>
        <button type="button" className="erp-link-btn" onClick={onSwitchToBootstrap}>
          Inicializar Empresa y Super Admin
        </button>
      </div>
    </form>
  );
}
