import React from 'react';

export interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon?: React.ReactNode;
  accent?: boolean;
}

export function StatCard({ label, value, detail, icon, accent = false }: StatCardProps) {
  return (
    <div className={`erp-stat-card ${accent ? 'erp-stat-card--accent' : ''}`.trim()}>
      <div className="erp-stat-card__top">
        <span className="erp-stat-card__label">{label}</span>
        {icon && <span className="erp-stat-card__icon">{icon}</span>}
      </div>
      <div className="erp-stat-card__value">{value}</div>
      {detail && <div className="erp-stat-card__detail">{detail}</div>}
    </div>
  );
}
