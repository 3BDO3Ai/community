import React from 'react';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  // Map the API status to display text and colors
  const isActive = status === 'active';
  const displayText = isActive ? 'Active' : status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <div
      className={`flex items-center px-[10px] py-[2px] rounded-[16px] h-[24px] ${
        isActive ? 'bg-[#ecf9f7]' : 'bg-[#fce8ec]'
      } ${className}`}
    >
      <p
        style={{
          fontFamily: 'Montserrat, sans-serif',
          fontWeight: 500,
          fontSize: '14px',
          lineHeight: '20px',
          letterSpacing: '0.14px',
          textAlign: 'center',
          color: isActive ? '#267666' : '#b21634',
        }}
      >
        {displayText}
      </p>
    </div>
  );
};
