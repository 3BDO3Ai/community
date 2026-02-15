'use client';

import React from 'react';
import { X } from 'lucide-react';

interface ToastNotificationProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose?: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  message,
  type = 'success',
  onClose,
}) => {
  const bgColor = type === 'success' ? '#4DBB7E' : '#ef4444';
  const borderColor = type === 'success' ? '#409C69' : '#dc2626';

  return (
    <div
      className="flex items-center justify-between gap-[10px] px-[16px] py-[12px] rounded-[8px] border w-full max-w-[442px]"
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        boxShadow:
          '0px 2px 4px 0px rgba(16, 24, 40, 0.06), 0px 4px 8px 0px rgba(16, 24, 40, 0.1)',
      }}
    >
      <p
        className="flex-1 text-white whitespace-pre-wrap"
        style={{
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.5',
        }}
      >
        {message}
      </p>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 w-[24px] h-[24px] flex items-center justify-center text-white hover:opacity-80 transition-opacity"
          aria-label="Close"
        >
          <X className="w-[14px] h-[14px]" />
        </button>
      )}
    </div>
  );
};
