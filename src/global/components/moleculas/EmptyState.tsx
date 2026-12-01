import React from 'react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="erp-empty-state">
      {icon && <div className="erp-empty-state__icon">{icon}</div>}
      <h3 className="erp-empty-state__title">{title}</h3>
      <p className="erp-empty-state__desc">{description}</p>
      {action && <div className="erp-empty-state__action">{action}</div>}
    </div>
  );
}
