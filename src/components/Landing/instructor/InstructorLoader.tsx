'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface InstructorLoaderProps {
  text?: string;
  size?: 'small' | 'medium' | 'large';
}

const InstructorLoader: React.FC<InstructorLoaderProps> = ({
  text = 'Loading Instructors...',
  size = 'medium',
}) => {
  // const sizeClasses = {
  //   small: 'w-[100px] h-[120px]',
  //   medium: 'w-[150px] h-[180px]',
  //   large: 'w-[200px] h-[240px]',
  // };

  const textSizeClasses = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg',
  };

  return (
    <div className="w-full flex flex-col justify-center items-center mx-auto">
      <div className="relative">
        {/* Animated SVG Charact */}
        {/* <motion.div
          animate={{
            scale: [1, 1.05, 1],
            rotate: [0, 2, -2, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={sizeClasses[size]}
        >
        <Image
          src="/loader-instructor.svg"
          alt="Instructor Character"
          width={116}
          height={140}
        />
        </motion.div> */}

        {/* Pulsing ring around character */}
        <motion.div
          className="absolute inset-0 "
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Orange text with fade animation */}
      <motion.p
        className={`text-[#FF7F24] ${textSizeClasses[size]} w-full text-center font-medium mt-2`}
        style={{ fontFamily: 'var(--font-montserrat), Montserrat, sans-serif' }}
        animate={{
          opacity: [0.6, 1, 0.6],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {text}
      </motion.p>

      {/* Loading dots */}
      <motion.div
        className="flex space-x-2 mt-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {[0, 1, 2].map((index) => (
          <motion.div
            key={index}
            className="w-2 h-2 bg-[#FF7F24] rounded-full"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: index * 0.3,
            }}
          />
        ))}
      </motion.div>
    </div>
  );
};

export default InstructorLoader;
