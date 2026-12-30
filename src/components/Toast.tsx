import React from 'react';
import { useMisra } from '../context/MisraContext';
import { Icon } from './Icon';

export const Toast: React.FC = () => {
  const { toastMessage } = useMisra();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-[90] px-5 py-2.5 rounded-full bg-ink text-canvas shadow-[var(--m-shadow-lift)] text-sm font-medium flex items-center gap-2 whitespace-nowrap animate-misra-fade pointer-events-none"
    >
      <Icon name="check_circle" size={16} filled />
      <span>{toastMessage}</span>
    </div>
  );
};
