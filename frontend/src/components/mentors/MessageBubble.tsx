'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  content: string;
  role: 'user' | 'assistant';
  mentorName?: string;
  mentorInitial?: string;
  timestamp?: number;
  isTyping?: boolean;
}

export function MessageBubble({
  content,
  role,
  mentorName,
  mentorInitial,
  timestamp,
  isTyping = false,
}: MessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('flex gap-3 mb-4', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {mentorInitial || 'M'}
        </div>
      )}

      {/* Message bubble */}
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-4 py-2.5',
          isUser
            ? 'bg-primary-500 text-white rounded-br-sm'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-sm'
        )}
      >
        {/* Mentor name */}
        {!isUser && mentorName && (
          <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-1">
            {mentorName}
          </p>
        )}

        {/* Content or typing indicator */}
        {isTyping ? (
          <div className="flex items-center gap-1 py-1">
            <motion.div
              className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0 }}
            />
            <motion.div
              className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
            />
            <motion.div
              className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
            />
          </div>
        ) : (
          <p className={cn('text-sm leading-relaxed whitespace-pre-wrap', isUser ? 'text-white' : '')}>
            {content}
          </p>
        )}

        {/* Timestamp */}
        {timestamp && !isTyping && (
          <p
            className={cn(
              'text-xs mt-1',
              isUser ? 'text-primary-100' : 'text-gray-400 dark:text-gray-500'
            )}
          >
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default MessageBubble;
