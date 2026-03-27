// src/components/ErrorDisplay.tsx
import React from 'react';
import { Button } from '@/components/ui/button';

interface ErrorDisplayProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onGoBack?: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  title = 'Error',
  message,
  onRetry,
  onGoBack,
}) => {
  return (
    <div
      className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center p-4"
      role="alert"
      aria-live="assertive"
    >
      <div className="card text-center max-w-md">
        <div
          className="text-red-500 text-5xl mb-4"
          aria-hidden="true"
        >
          ⚠️
        </div>
        <h2
          className="text-2xl font-bold text-black dark:text-seasalt mb-2"
          id="error-title"
        >
          {title}
        </h2>
        <p
          className="text-davys-gray dark:text-rose-quartz mb-6"
          id="error-message"
        >
          {message}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {onRetry && (
            <Button onClick={onRetry}>
              Try Again
            </Button>
          )}
          {onGoBack && (
            <Button variant="outline" onClick={onGoBack}>
              Go Back
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorDisplay;