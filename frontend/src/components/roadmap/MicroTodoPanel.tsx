'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  LayoutGrid,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useTodoStore, groupTodos, groupLabels, TodoItem } from '@/stores/todoStore';
import { MicroTodoItem } from './MicroTodoItem';

interface Milestone {
  id: string;
  title: string;
  tinyEvents?: {
    id: string;
    title: string;
    type: 'conference' | 'cold_call' | 'project_idea' | 'networking' | 'workshop';
    description: string;
    priority: 'high' | 'medium' | 'low';
    completed: boolean;
    date?: string;
    location?: string;
    contactInfo?: string;
  }[];
}

interface MicroTodoPanelProps {
  milestones: Milestone[];
  className?: string;
}

const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High Priority' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'completed', label: 'Completed' },
] as const;

const groupByOptions = [
  { value: 'type', label: 'Type' },
  { value: 'priority', label: 'Priority' },
  { value: 'milestone', label: 'Milestone' },
  { value: 'none', label: 'None' },
] as const;

export function MicroTodoPanel({ milestones, className }: MicroTodoPanelProps) {
  const { filter, groupBy, isCollapsed, setFilter, setGroupBy, setCollapsed, isCompleted, getCompletedCount } = useTodoStore();

  // Convert milestones to flat todo list
  const allTodos: TodoItem[] = useMemo(() => {
    return milestones.flatMap((milestone) =>
      (milestone.tinyEvents || []).map((event) => ({
        id: event.id,
        milestoneId: milestone.id,
        title: event.title,
        description: event.description,
        type: event.type,
        priority: event.priority,
        completed: event.completed,
        date: event.date,
        location: event.location,
        contactInfo: event.contactInfo,
      }))
    );
  }, [milestones]);

  // Get milestone titles for display
  const milestoneTitles = useMemo(() => {
    const map: Record<string, string> = {};
    milestones.forEach((m) => {
      map[m.id] = m.title;
    });
    return map;
  }, [milestones]);

  // Apply filter
  const filteredTodos = useMemo(() => {
    return allTodos.filter((todo) => {
      const todoCompleted = isCompleted(todo.id);

      switch (filter) {
        case 'completed':
          return todoCompleted;
        case 'high':
        case 'medium':
        case 'low':
          return !todoCompleted && todo.priority === filter;
        case 'all':
        default:
          return !todoCompleted;
      }
    });
  }, [allTodos, filter, isCompleted]);

  // Group todos
  const groupedTodos = useMemo(() => {
    return groupTodos(filteredTodos, groupBy);
  }, [filteredTodos, groupBy]);

  // Stats
  const totalCount = allTodos.length;
  const completedCount = getCompletedCount();
  const highPriorityCount = allTodos.filter((t) => t.priority === 'high' && !isCompleted(t.id)).length;

  // Collapsed view
  if (isCollapsed) {
    return (
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 48, opacity: 1 }}
        className={cn('flex flex-col items-center py-4', className)}
      >
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
          title="Expand panel"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
        <div className="mt-4 flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Zap className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-xs font-bold text-gray-900 dark:text-white">
            {filteredTodos.length}
          </span>
          {highPriorityCount > 0 && (
            <Badge variant="error" size="sm" className="text-[10px] px-1">
              {highPriorityCount}
            </Badge>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 'auto', opacity: 1 }}
      className={cn('flex flex-col h-full', className)}
    >
      <Card className="flex flex-col h-full overflow-hidden">
        {/* Header */}
        <CardHeader className="flex-shrink-0 pb-2 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Zap className="w-5 h-5 text-amber-500" />
              Action Items
            </CardTitle>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
              title="Collapse panel"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span>{filteredTodos.length} items</span>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-green-500" />
              {completedCount} done
            </span>
            {highPriorityCount > 0 && (
              <>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <Badge variant="error" size="sm">{highPriorityCount} urgent</Badge>
              </>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-1 flex-wrap">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    'px-2 py-1 text-xs rounded-full transition-colors',
                    filter === option.value
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Group by */}
          <div className="flex items-center gap-2 mt-2">
            <LayoutGrid className="w-3 h-3 text-gray-400" />
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as any)}
              className="text-xs bg-transparent border-0 text-gray-600 dark:text-gray-400 focus:ring-0 cursor-pointer pr-6"
            >
              {groupByOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  Group by {option.label}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>

        {/* Todo list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-300 dark:text-green-700 mx-auto mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filter === 'completed'
                  ? 'No completed items yet'
                  : filter === 'all'
                  ? 'All caught up!'
                  : `No ${filter} priority items`}
              </p>
            </div>
          ) : (
            Object.entries(groupedTodos).map(([group, todos]) => (
              <div key={group}>
                {/* Group header */}
                {groupBy !== 'none' && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {groupBy === 'milestone'
                        ? milestoneTitles[group] || group
                        : groupLabels[groupBy]?.[group] || group}
                    </span>
                    <Badge variant="default" size="sm">{todos.length}</Badge>
                  </div>
                )}

                {/* Todo items */}
                <div className="space-y-2">
                  <AnimatePresence mode="popLayout">
                    {todos.map((todo) => (
                      <MicroTodoItem
                        key={todo.id}
                        todo={todo}
                        showMilestone={groupBy !== 'milestone'}
                        milestoneTitle={milestoneTitles[todo.milestoneId]}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </motion.div>
  );
}

export default MicroTodoPanel;
