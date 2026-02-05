'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, Reorder } from 'framer-motion';
import { cn } from '@/lib/utils';
import { GripVertical, Clock } from 'lucide-react';
import { Button } from '@/components/ui';

interface Task {
  id: string;
  title: string;
  category: string;
  urgency: 'low' | 'medium' | 'high';
}

interface BehavioralSignal {
  timestamp: number;
  action: 'drag_start' | 'drag_end' | 'reorder' | 'submit';
  taskId?: string;
  fromPosition?: number;
  toPosition?: number;
}

interface PriorityOrganizerProps {
  onComplete: (result: {
    finalOrder: string[];
    signals: BehavioralSignal[];
    timeSpent: number;
  }) => void;
}

const initialTasks: Task[] = [
  { id: '1', title: 'Respond to urgent client email', category: 'Communication', urgency: 'high' },
  { id: '2', title: 'Prepare presentation for next week', category: 'Planning', urgency: 'medium' },
  { id: '3', title: 'Review team member code', category: 'Collaboration', urgency: 'medium' },
  { id: '4', title: 'Learn new framework feature', category: 'Growth', urgency: 'low' },
  { id: '5', title: 'Fix critical production bug', category: 'Technical', urgency: 'high' },
  { id: '6', title: 'Update project documentation', category: 'Organization', urgency: 'low' },
];

export function PriorityOrganizer({ onComplete }: PriorityOrganizerProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(90);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const recordSignal = useCallback((signal: Omit<BehavioralSignal, 'timestamp'>) => {
    setSignals((prev) => [...prev, { ...signal, timestamp: Date.now() }]);
  }, []);

  const handleReorder = (newOrder: Task[]) => {
    const oldIndex = tasks.findIndex((t) => !newOrder.find((n, i) => n.id === tasks[i]?.id));
    const newIndex = newOrder.findIndex((n, i) => n.id !== tasks[i]?.id);

    recordSignal({
      action: 'reorder',
      taskId: newOrder[newIndex]?.id,
      fromPosition: oldIndex,
      toPosition: newIndex,
    });

    setTasks(newOrder);
  };

  const handleSubmit = () => {
    recordSignal({ action: 'submit' });
    onComplete({
      finalOrder: tasks.map((t) => t.id),
      signals,
      timeSpent: Date.now() - startTime,
    });
  };

  const urgencyColors = {
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Priority Organizer</h2>
          <p className="text-gray-600 dark:text-gray-400">Drag to arrange tasks by importance</p>
        </div>
        <div
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-full font-medium',
            timeLeft <= 30 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
          )}
        >
          <Clock className="w-4 h-4" />
          {timeLeft}s
        </div>
      </div>

      <Reorder.Group axis="y" values={tasks} onReorder={handleReorder} className="space-y-3">
        {tasks.map((task, index) => (
          <Reorder.Item
            key={task.id}
            value={task}
            onDragStart={() => recordSignal({ action: 'drag_start', taskId: task.id })}
            onDragEnd={() => recordSignal({ action: 'drag_end', taskId: task.id })}
          >
            <motion.div
              layout
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-4 cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center justify-center w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400 font-medium">
                {index + 1}
              </div>
              <GripVertical className="w-5 h-5 text-gray-400" />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 dark:text-white">{task.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{task.category}</p>
              </div>
              <span className={cn('px-2 py-1 rounded text-xs font-medium', urgencyColors[task.urgency])}>
                {task.urgency}
              </span>
            </motion.div>
          </Reorder.Item>
        ))}
      </Reorder.Group>

      <div className="mt-6 text-center">
        <Button onClick={handleSubmit} size="lg">
          Submit Order
        </Button>
      </div>
    </div>
  );
}
