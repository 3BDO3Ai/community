import React from 'react';

interface StatusBadgeProps {
  status: 'passed' | 'failed' | 'not published';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'passed':
        return {
          label: 'Passed',
          bgColor: '#ecf9f7',
          textColor: '#267666',
        };
      case 'failed':
        return {
          label: 'Failed',
          bgColor: '#fce8ec',
          textColor: '#b21634',
        };
      case 'not published':
        return {
          label: 'Not Published',
          bgColor: '#fff9ed',
          textColor: '#a77b2e',
        };
      default:
        return {
          label: 'Unknown',
          bgColor: '#eceff3',
          textColor: '#0d0d12',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      className="flex h-[20px] items-center px-[8px] py-[2px] rounded-[16px]"
      style={{ backgroundColor: config.bgColor }}
    >
      <p
        style={{
          fontFamily: 'Montserrat, sans-serif',
          fontWeight: 500,
          fontSize: '12px',
          lineHeight: '18px',
          letterSpacing: '0.12px',
          color: config.textColor,
        }}
      >
        {config.label}
      </p>
    </div>
  );
};
