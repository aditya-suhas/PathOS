'use client';

import { motion } from 'framer-motion';

interface RoadmapAvatarProps {
  position: { x: number; y: number };
  isAnimating?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function RoadmapAvatar({ position, isAnimating = false, size = 'md' }: RoadmapAvatarProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <motion.div
      className="absolute z-20"
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
      initial={false}
      animate={{
        x: '-50%',
        y: '-50%',
        ...(isAnimating ? {
          y: ['-50%', '-60%', '-50%'],
        } : {}),
      }}
      transition={{
        x: { duration: 0 },
        y: isAnimating ? {
          duration: 0.6,
          repeat: Infinity,
          ease: 'easeInOut',
        } : { duration: 0.8, ease: 'easeOut' },
      }}
    >
      {/* Avatar Container */}
      <div className={`${sizeClasses[size]} relative`}>
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-full blur-md opacity-60 animate-pulse" />

        {/* Avatar body */}
        <div className="relative w-full h-full bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
          {/* Face */}
          <div className="relative w-3/4 h-3/4">
            {/* Eyes */}
            <motion.div
              className="absolute top-1/4 left-1/4 w-2 h-2 bg-white rounded-full"
              animate={isAnimating ? { scaleY: [1, 0.3, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            />
            <motion.div
              className="absolute top-1/4 right-1/4 w-2 h-2 bg-white rounded-full"
              animate={isAnimating ? { scaleY: [1, 0.3, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            />
            {/* Smile */}
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-4 h-2 border-b-2 border-white rounded-full" />
          </div>
        </div>

        {/* Walking dust particles when animating */}
        {isAnimating && (
          <>
            <motion.div
              className="absolute -bottom-1 left-1/2 w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full opacity-50"
              initial={{ x: '-50%', y: 0, opacity: 0.5, scale: 0.5 }}
              animate={{ x: '-200%', y: 10, opacity: 0, scale: 1 }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.3 }}
            />
            <motion.div
              className="absolute -bottom-1 left-1/2 w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full opacity-50"
              initial={{ x: '-50%', y: 0, opacity: 0.5, scale: 0.5 }}
              animate={{ x: '100%', y: 10, opacity: 0, scale: 1 }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.3, delay: 0.15 }}
            />
          </>
        )}
      </div>

      {/* "You are here" label */}
      <motion.div
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap"
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <span className="text-xs font-medium text-primary-600 dark:text-primary-400 bg-white dark:bg-gray-800 px-2 py-1 rounded-full shadow-sm border border-primary-200 dark:border-primary-800">
          You are here
        </span>
      </motion.div>
    </motion.div>
  );
}
