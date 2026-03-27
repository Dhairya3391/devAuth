// src/components/EmptyState.tsx
import React from 'react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
}) => {
  return (
    <div
      className="card text-center py-12"
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto mb-4">
        {icon ? icon : (
          <div
            className="text-5xl text-davys-gray dark:text-rose-quartz mb-4"
            aria-hidden="true"
          >
            📋
          </div>
        )}
      </div>
      <h3
        className="text-lg font-medium text-black dark:text-seasalt mb-2"
        id="empty-state-title"
      >
        {title}
      </h3>
      <p
        className="text-davys-gray dark:text-rose-quartz mb-6"
        id="empty-state-description"
      >
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;