import React, { useState } from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { Select } from '../../../global/components/atomos/Select';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { BootstrapAdminRequestDto } from '../types/api';

export interface BootstrapFormProps {
  onSubmit: (payload: BootstrapAdminRequestDto) => Promise<unknown>;
  onSwitchToLogin: () => void;
}

const CURRENCY_OPTIONS = [
  { value: 'COP', label: 'COP — Peso Colombiano (Fiat)' },
  { value: 'USD', label: 'USD — Dólar Estadounidense (Fiat)' },
  { value: 'USDT', label: 'USDT — Tether (Crypto)' },
];

export function BootstrapForm({ onSubmit, onSwitchToLogin }: BootstrapFormProps) {
  const [companyNit, setCompanyNit] = useState('');
  const [companyLegalName, setCompanyLegalName] = useState('');
  const [companyTradeName, setCompanyTradeName] = useState('');
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('COP');
  const [adminFullName, setAdminFullName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !companyNit.trim() ||
      !companyLegalName.trim() ||
      !adminFullName.trim() ||
      !adminEmail.trim() ||
      adminPassword.length < 8
    ) {
      setError(
        'Completa todos los campos obligatorios. La contraseña del Super Administrador debe tener mínimo 8 caracteres.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        companyNit: companyNit.trim(),
        companyLegalName: companyLegalName.trim(),
        companyTradeName: companyTradeName.trim() || null,
        baseCurrencyCode,
        adminFullName: adminFullName.trim(),
        adminEmail: adminEmail.trim(),
        adminPassword,
      });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudo inicializar el sistema.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="erp-stack-md" noValidate>
      <div className="erp-alert erp-alert--gold">
        <ShieldAlert size={18} />
        <div>
          <strong>Inicialización única (`/api/auth/bootstrap`)</strong>
          <p>
            Registra la empresa minera principal, los permisos base del sistema, el rol{' '}
            <code>SUPER_ADMIN</code> y la primera cuenta administradora.
          </p>
        </div>
      </div>

      {error && (
        <div className="erp-alert erp-alert--danger" role="alert">
          {error}
        </div>
      )}

      <div className="erp-grid-2">
        <Input
          label="NIT de la Empresa *"
          placeholder="901456789-1"
          value={companyNit}
          onChange={(e) => setCompanyNit(e.target.value)}
          required
        />
        <Select
          label="Moneda Base *"
          options={CURRENCY_OPTIONS}
          value={baseCurrencyCode}
          onChange={(e) => setBaseCurrencyCode(e.target.value)}
        />
      </div>

      <div className="erp-grid-2">
        <Input
          label="Razón Social *"
          placeholder="GoldInvesting Operaciones Mineras S.A.S."
          value={companyLegalName}
          onChange={(e) => setCompanyLegalName(e.target.value)}
          required
        />
        <Input
          label="Nombre Comercial (Opcional)"
          placeholder="GoldInvesting"
          value={companyTradeName}
          onChange={(e) => setCompanyTradeName(e.target.value)}
        />
      </div>

      <div className="erp-divider" />

      <Input
        label="Nombre Completo del Super Admin *"
        placeholder="Sebastián Administrador"
        value={adminFullName}
        onChange={(e) => setAdminFullName(e.target.value)}
        required
      />

      <div className="erp-grid-2">
        <Input
          label="Correo Corporativo *"
          type="email"
          placeholder="admin@goldinvesting.co"
          value={adminEmail}
          onChange={(e) => setAdminEmail(e.target.value)}
          required
        />
        <Input
          label="Contraseña Inicial *"
          type="password"
          placeholder="Mínimo 8 caracteres"
          value={adminPassword}
          onChange={(e) => setAdminPassword(e.target.value)}
          hint="Mínimo 8 caracteres."
          required
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        isLoading={isSubmitting}
        leftIcon={<Sparkles size={18} />}
      >
        Inicializar ERP Minero
      </Button>

      <div className="erp-auth-switch">
        <span>¿Ya inicializaste el sistema?</span>
        <button type="button" className="erp-link-btn" onClick={onSwitchToLogin}>
          Volver al inicio de sesión
        </button>
      </div>
    </form>
  );
}
