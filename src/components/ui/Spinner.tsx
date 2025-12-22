'use client';

import { motion } from 'framer-motion';
import clsx from 'clsx';

interface SpinnerProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-6 h-6 border-2',
  md: 'w-10 h-10 border-4',
  lg: 'w-14 h-14 border-4',
};

const textSizeMap = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export default function Spinner({
  text = 'Loading...',
  size = 'md',
  className,
}: SpinnerProps) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center gap-3',
        className
      )}
    >
      {/* Spinner */}
      <motion.div
        className={clsx(
          'rounded-full border-primary border-t-transparent',
          sizeMap[size]
        )}
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: 1,
          ease: 'linear',
        }}
      />

      {/* Text */}
      {text && (
        <motion.p
          className={clsx(
            'font-medium text-primary',
            textSizeMap[size]
          )}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
}
