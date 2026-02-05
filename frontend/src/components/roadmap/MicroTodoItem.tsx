'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Phone,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { TodoItem, useTodoStore } from '@/stores/todoStore';

interface MicroTodoItemProps {
  todo: TodoItem;
  showMilestone?: boolean;
  milestoneTitle?: string;
}

const typeIcons: Record<string, string> = {
  conference: '📅',
  cold_call: '📞',
  project_idea: '💡',
  networking: '🤝',
  workshop: '⚡',
};

const typeColors: Record<string, string> = {
  conference: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600',
  cold_call: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600',
  project_idea: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600',
  networking: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
  workshop: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600',
};

const priorityBorders: Record<string, string> = {
  high: 'border-l-red-500',
  medium: 'border-l-yellow-500',
  low: 'border-l-green-500',
};

const priorityBadges: Record<string, { variant: 'error' | 'warning' | 'default'; label: string }> = {
  high: { variant: 'error', label: 'High' },
  medium: { variant: 'warning', label: 'Medium' },
  low: { variant: 'default', label: 'Low' },
};

export function MicroTodoItem({
  todo,
  showMilestone = false,
  milestoneTitle,
}: MicroTodoItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isCompleted, toggleTodo } = useTodoStore();
  const completed = isCompleted(todo.id);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleTodo(todo.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className={cn(
        'border-l-4 rounded-r-lg transition-all',
        priorityBorders[todo.priority],
        completed ? 'opacity-60 bg-gray-50 dark:bg-gray-800/30' : 'bg-white dark:bg-gray-800'
      )}
    >
      {/* Main row - always visible */}
      <div
        className="flex items-start gap-3 p-3 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Checkbox */}
        <div className="pt-0.5">
          <button
            onClick={handleToggle}
            className={cn(
              'w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all',
              completed
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
            )}
          >
            {completed && (
              <motion.svg
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </motion.svg>
            )}
          </button>
        </div>

        {/* Type icon */}
        <div className={cn('p-1.5 rounded-lg text-sm', typeColors[todo.type])}>
          {typeIcons[todo.type]}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'text-sm font-medium text-gray-900 dark:text-white',
              completed && 'line-through text-gray-500 dark:text-gray-400'
            )}
          >
            {todo.title}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {todo.type.replace('_', ' ')}
            </span>
            {todo.date && (
              <>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(todo.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </>
            )}
            {showMilestone && milestoneTitle && (
              <>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[100px]">
                  {milestoneTitle}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Priority badge and expand button */}
        <div className="flex items-center gap-2">
          <Badge variant={priorityBadges[todo.priority].variant} size="sm">
            {priorityBadges[todo.priority].label}
          </Badge>
          <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-0 ml-8 space-y-2">
              {/* Description */}
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {todo.description}
              </p>

              {/* Additional details */}
              <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                {todo.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {todo.location}
                  </span>
                )}
                {todo.contactInfo && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {todo.contactInfo}
                  </span>
                )}
              </div>

              {/* Quick actions */}
              {todo.contactInfo && todo.contactInfo.includes('linkedin.com') && (
                <a
                  href={todo.contactInfo.includes('http') ? todo.contactInfo : `https://${todo.contactInfo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Open LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default MicroTodoItem;
