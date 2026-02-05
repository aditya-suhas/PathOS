'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  CheckCircle,
  Circle,
  Clock,
  Lock,
  BookOpen,
  Code,
  Award,
  Users,
  Flag,
} from 'lucide-react';

interface CheckpointProps {
  id: string;
  title: string;
  phase: number;
  status: 'completed' | 'in_progress' | 'locked';
  type: 'course' | 'project' | 'certification' | 'networking';
  position: { x: number; y: number };
  isSelected?: boolean;
  onClick?: () => void;
  isLaunchPoint?: boolean;
}

const typeIcons = {
  course: BookOpen,
  project: Code,
  certification: Award,
  networking: Users,
};

const phaseThemes = {
  1: {
    name: 'Foundation Valley',
    bgGradient: 'from-emerald-500 to-green-600',
    ringColor: 'ring-emerald-400',
    completedBg: 'bg-emerald-100 dark:bg-emerald-900/40',
    completedText: 'text-emerald-700 dark:text-emerald-300',
  },
  2: {
    name: 'Skill Hills',
    bgGradient: 'from-blue-500 to-cyan-600',
    ringColor: 'ring-blue-400',
    completedBg: 'bg-blue-100 dark:bg-blue-900/40',
    completedText: 'text-blue-700 dark:text-blue-300',
  },
  3: {
    name: 'Experience Mountain',
    bgGradient: 'from-purple-500 to-violet-600',
    ringColor: 'ring-purple-400',
    completedBg: 'bg-purple-100 dark:bg-purple-900/40',
    completedText: 'text-purple-700 dark:text-purple-300',
  },
  4: {
    name: 'Launch Summit',
    bgGradient: 'from-amber-500 to-orange-600',
    ringColor: 'ring-amber-400',
    completedBg: 'bg-amber-100 dark:bg-amber-900/40',
    completedText: 'text-amber-700 dark:text-amber-300',
  },
};

export function Checkpoint({
  id,
  title,
  phase,
  status,
  type,
  position,
  isSelected,
  onClick,
  isLaunchPoint,
}: CheckpointProps) {
  const theme = phaseThemes[phase as keyof typeof phaseThemes] || phaseThemes[1];
  const TypeIcon = typeIcons[type];

  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'in_progress':
        return <Clock className="w-4 h-4" />;
      case 'locked':
        return <Lock className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  return (
    <motion.button
      className="absolute z-10"
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1, x: '-50%', y: '-50%' }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      whileHover={status !== 'locked' ? { scale: 1.1 } : {}}
      whileTap={status !== 'locked' ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={status === 'locked'}
    >
      {/* Main checkpoint marker */}
      <div
        className={cn(
          'relative w-14 h-14 rounded-full flex items-center justify-center transition-all',
          isSelected && 'ring-4',
          isSelected && theme.ringColor,
          status === 'completed' && `bg-gradient-to-br ${theme.bgGradient} text-white shadow-lg`,
          status === 'in_progress' && 'bg-white dark:bg-gray-800 border-4 border-primary-500 text-primary-600 dark:text-primary-400 shadow-lg',
          status === 'locked' && 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 opacity-60',
          !isSelected && status !== 'locked' && 'hover:shadow-xl'
        )}
      >
        {isLaunchPoint ? (
          <Flag className="w-6 h-6" />
        ) : (
          <TypeIcon className="w-6 h-6" />
        )}

        {/* Status indicator badge */}
        <div
          className={cn(
            'absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center',
            status === 'completed' && 'bg-green-500 text-white',
            status === 'in_progress' && 'bg-primary-500 text-white animate-pulse',
            status === 'locked' && 'bg-gray-400 dark:bg-gray-600 text-white'
          )}
        >
          {getStatusIcon()}
        </div>
      </div>

      {/* Checkpoint label */}
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={cn(
          'absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap max-w-[120px]',
          'text-center'
        )}
      >
        <span
          className={cn(
            'text-xs font-medium px-2 py-1 rounded-lg block truncate',
            status === 'completed' && theme.completedBg,
            status === 'completed' && theme.completedText,
            status === 'in_progress' && 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300',
            status === 'locked' && 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
          )}
        >
          {title}
        </span>
      </motion.div>

      {/* Pulse animation for in-progress */}
      {status === 'in_progress' && (
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-primary-400"
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}
