'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ChevronRight,
  Map,
  Target,
  Zap,
  Calendar,
  Phone,
  Lightbulb,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Progress } from '@/components/ui';
import { MiniMilestone } from './MiniMilestone';
import { cn } from '@/lib/utils';

interface TinyEvent {
  id: string;
  title: string;
  type: 'conference' | 'cold_call' | 'project_idea' | 'networking' | 'workshop';
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  date?: string;
}

interface Milestone {
  id: string;
  title: string;
  phase: number;
  status: 'completed' | 'in_progress' | 'locked';
  type: 'course' | 'project' | 'certification' | 'networking';
  targetDate?: string;
  tinyEvents?: TinyEvent[];
}

interface RoadmapPreviewProps {
  careerPath?: string;
  currentPhase?: number;
  totalPhases?: number;
  progress?: number;
  milestones?: Milestone[];
  className?: string;
}

// Default milestones for demo
const defaultMilestones: Milestone[] = [
  {
    id: '1',
    title: 'Design Fundamentals',
    phase: 1,
    status: 'completed',
    type: 'course',
    tinyEvents: [],
  },
  {
    id: '2',
    title: 'Figma Mastery',
    phase: 1,
    status: 'completed',
    type: 'course',
    tinyEvents: [],
  },
  {
    id: '3',
    title: 'UX Research Methods',
    phase: 1,
    status: 'in_progress',
    type: 'course',
    targetDate: '2024-04-15',
    tinyEvents: [
      {
        id: 't3',
        title: 'Cold Call: Sarah Chen (UX Researcher at Stripe)',
        type: 'cold_call',
        priority: 'high',
        completed: false,
      },
      {
        id: 't4',
        title: 'User Research Portfolio Piece',
        type: 'project_idea',
        priority: 'medium',
        completed: false,
      },
      {
        id: 't5',
        title: 'UXR Conference 2024',
        type: 'conference',
        priority: 'medium',
        completed: false,
        date: '2024-05-15',
      },
    ],
  },
  {
    id: '4',
    title: 'Portfolio Project 1',
    phase: 2,
    status: 'locked',
    type: 'project',
    tinyEvents: [],
  },
  {
    id: '5',
    title: 'Interaction Design',
    phase: 2,
    status: 'locked',
    type: 'course',
    tinyEvents: [],
  },
];

// Event type icons
const eventTypeIcons = {
  conference: MapPin,
  cold_call: Phone,
  project_idea: Lightbulb,
  networking: Target,
  workshop: Zap,
};

const eventTypeColors = {
  conference: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30',
  cold_call: 'text-orange-500 bg-orange-100 dark:bg-orange-900/30',
  project_idea: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30',
  networking: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
  workshop: 'text-pink-500 bg-pink-100 dark:bg-pink-900/30',
};

const priorityColors = {
  high: 'border-l-red-500',
  medium: 'border-l-yellow-500',
  low: 'border-l-green-500',
};

export function RoadmapPreview({
  careerPath = 'Product Designer',
  currentPhase = 1,
  totalPhases = 4,
  progress = 23,
  milestones = defaultMilestones,
  className,
}: RoadmapPreviewProps) {
  // Get next 3 milestones (current + upcoming)
  const nextMilestones = milestones
    .filter((m) => m.status !== 'completed')
    .slice(0, 3);

  // Get current milestone
  const currentMilestone = milestones.find((m) => m.status === 'in_progress');

  // Get urgent todos (high priority, not completed)
  const urgentTodos = milestones
    .flatMap((m) => m.tinyEvents || [])
    .filter((e) => !e.completed)
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })
    .slice(0, 3);

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Map className="w-5 h-5 text-primary-500" />
            Your Journey
          </CardTitle>
          <Link
            href="/roadmap"
            className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-1"
          >
            View Full Roadmap <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {careerPath} Path • Phase {currentPhase} of {totalPhases}
        </p>
      </CardHeader>

      <CardContent>
        {/* Mini Progress Visual */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Overall Progress
            </span>
            <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
              {progress}%
            </span>
          </div>
          <Progress value={progress} variant="gradient" size="md" />

          {/* Phase indicators */}
          <div className="flex justify-between mt-3">
            {Array.from({ length: totalPhases }).map((_, i) => (
              <div key={i} className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    i + 1 < currentPhase
                      ? 'bg-green-500 text-white'
                      : i + 1 === currentPhase
                      ? 'bg-primary-500 text-white ring-4 ring-primary-200 dark:ring-primary-800'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  )}
                >
                  {i + 1 < currentPhase ? <CheckCircle className="w-4 h-4" /> : i + 1}
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {['Foundation', 'Specialize', 'Experience', 'Launch'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Next Milestones */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <Target className="w-4 h-4" />
              Next Milestones
            </h4>
            <div className="space-y-2">
              {nextMilestones.map((milestone, index) => (
                <MiniMilestone
                  key={milestone.id}
                  title={milestone.title}
                  type={milestone.type}
                  status={milestone.status}
                  targetDate={milestone.targetDate}
                  index={index}
                />
              ))}
            </div>
          </div>

          {/* Urgent To-Dos */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Action Items
              {urgentTodos.filter((t) => t.priority === 'high').length > 0 && (
                <Badge variant="error" size="sm">
                  {urgentTodos.filter((t) => t.priority === 'high').length} urgent
                </Badge>
              )}
            </h4>
            <div className="space-y-2">
              {urgentTodos.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                  No action items yet
                </p>
              ) : (
                urgentTodos.map((todo, index) => {
                  const Icon = eventTypeIcons[todo.type];
                  return (
                    <motion.div
                      key={todo.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        'flex items-start gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 border-l-4',
                        priorityColors[todo.priority]
                      )}
                    >
                      <div className={cn('p-1 rounded', eventTypeColors[todo.type])}>
                        <Icon className="w-3 h-3" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-900 dark:text-white truncate">
                          {todo.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {todo.type.replace('_', ' ')}
                          {todo.date && ` • ${new Date(todo.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
            {urgentTodos.length > 0 && (
              <Link
                href="/roadmap"
                className="mt-3 text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
              >
                See all action items <ChevronRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Link href="/roadmap">
            <Button className="w-full" variant="outline">
              <Map className="w-4 h-4 mr-2" />
              Open Full Roadmap
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default RoadmapPreview;
