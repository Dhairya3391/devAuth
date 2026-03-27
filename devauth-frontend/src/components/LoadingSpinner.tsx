// src/components/LoadingSpinner.tsx
import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  fullScreen = false,
}) => {
  const containerClasses = fullScreen
    ? 'min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center'
    : 'flex items-center justify-center';

  return (
    <div
      className={containerClasses}
      role="status"
      aria-live="polite"
    >
      <div className="text-center">
        <div
          className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"
          aria-hidden="true"
        ></div>
        <p className="mt-4 text-davys-gray dark:text-rose-quartz">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;