'use client';

import { motion } from 'framer-motion';
import { CheckCircle, Clock, Circle, BookOpen, Code, Award, Users } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';

interface MiniMilestoneProps {
  title: string;
  type: 'course' | 'project' | 'certification' | 'networking';
  status: 'completed' | 'in_progress' | 'locked';
  targetDate?: string;
  index: number;
}

const typeIcons = {
  course: BookOpen,
  project: Code,
  certification: Award,
  networking: Users,
};

const typeColors = {
  course: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
  project: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30',
  certification: 'text-amber-500 bg-amber-100 dark:bg-amber-900/30',
  networking: 'text-green-500 bg-green-100 dark:bg-green-900/30',
};

const statusConfig = {
  completed: {
    icon: CheckCircle,
    color: 'text-green-500',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    label: 'Completed',
  },
  in_progress: {
    icon: Clock,
    color: 'text-primary-500',
    bgColor: 'bg-primary-100 dark:bg-primary-900/30',
    label: 'In Progress',
  },
  locked: {
    icon: Circle,
    color: 'text-gray-400',
    bgColor: 'bg-gray-100 dark:bg-gray-700',
    label: 'Upcoming',
  },
};

export function MiniMilestone({ title, type, status, targetDate, index }: MiniMilestoneProps) {
  const TypeIcon = typeIcons[type];
  const StatusIcon = statusConfig[status].icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl transition-all',
        status === 'locked'
          ? 'bg-gray-50 dark:bg-gray-800/50 opacity-60'
          : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
      )}
    >
      {/* Status indicator */}
      <div className={cn('p-2 rounded-lg', statusConfig[status].bgColor)}>
        <StatusIcon className={cn('w-4 h-4', statusConfig[status].color)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'font-medium text-sm truncate',
          status === 'locked'
            ? 'text-gray-500 dark:text-gray-400'
            : 'text-gray-900 dark:text-white'
        )}>
          {title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={cn('flex items-center gap-1 text-xs', typeColors[type])}>
            <TypeIcon className="w-3 h-3" />
            {type}
          </span>
          {targetDate && status !== 'completed' && (
            <>
              <span className="text-gray-300 dark:text-gray-600">•</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {new Date(targetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Status badge for in progress */}
      {status === 'in_progress' && (
        <Badge variant="primary" size="sm">Active</Badge>
      )}
    </motion.div>
  );
}

export default MiniMilestone;
