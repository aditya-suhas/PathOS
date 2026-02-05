'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Circle,
  Clock,
  BookOpen,
  Code,
  Award,
  Users,
  ExternalLink,
  Calendar,
  Target,
  Phone,
  Lightbulb,
  MapPin,
  MessageSquare,
  Zap,
  ChevronDown,
  ChevronUp,
  Map,
  List,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Progress, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { VisualRoadmap } from '@/components/roadmap';
import { MicroTodoPanel } from '@/components/roadmap/MicroTodoPanel';

interface TinyEvent {
  id: string;
  title: string;
  type: 'conference' | 'cold_call' | 'project_idea' | 'networking' | 'workshop';
  description: string;
  date?: string;
  location?: string;
  contactInfo?: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  phase: number;
  status: 'completed' | 'in_progress' | 'locked';
  type: 'course' | 'project' | 'certification' | 'networking';
  resources: {
    title: string;
    type: string;
    url: string;
    duration?: string;
  }[];
  targetDate?: string;
  tinyEvents?: TinyEvent[];
}

const phases = [
  { id: 1, title: 'Foundation', description: 'Build core skills' },
  { id: 2, title: 'Specialization', description: 'Develop expertise' },
  { id: 3, title: 'Experience', description: 'Build portfolio' },
  { id: 4, title: 'Launch', description: 'Enter the field' },
];

const milestones: Milestone[] = [
  {
    id: '1',
    title: 'Design Fundamentals',
    description: 'Learn the core principles of visual design, typography, and color theory.',
    phase: 1,
    status: 'completed',
    type: 'course',
    resources: [
      {
        title: 'Google UX Design Certificate',
        type: 'Course',
        url: 'https://coursera.org/google-ux',
        duration: '6 months',
      },
      {
        title: 'Refactoring UI',
        type: 'Book',
        url: 'https://refactoringui.com',
      },
    ],
    tinyEvents: [
      {
        id: 't1',
        title: 'Local Design Meetup',
        type: 'networking',
        description: 'Attend the monthly UX design meetup in your city',
        date: '2024-03-20',
        location: 'WeWork Downtown',
        priority: 'medium',
        completed: true,
      },
    ],
  },
  {
    id: '2',
    title: 'Figma Mastery',
    description: 'Become proficient in Figma for UI design, prototyping, and design systems.',
    phase: 1,
    status: 'completed',
    type: 'course',
    resources: [
      {
        title: 'Figma Academy',
        type: 'Course',
        url: 'https://figma.com/learn',
        duration: '4 weeks',
      },
    ],
    tinyEvents: [
      {
        id: 't2',
        title: 'Figma Config Conference',
        type: 'conference',
        description: 'Watch Figma Config sessions online or attend in person',
        date: '2024-06-26',
        location: 'San Francisco / Online',
        priority: 'high',
        completed: false,
      },
    ],
  },
  {
    id: '3',
    title: 'UX Research Methods',
    description: 'Learn user research techniques including interviews, surveys, and usability testing.',
    phase: 1,
    status: 'in_progress',
    type: 'course',
    targetDate: '2024-04-15',
    resources: [
      {
        title: 'UX Research & Strategy',
        type: 'Course',
        url: 'https://interaction-design.org',
        duration: '3 months',
      },
      {
        title: 'Just Enough Research',
        type: 'Book',
        url: 'https://abookapart.com',
      },
    ],
    tinyEvents: [
      {
        id: 't3',
        title: 'Cold Call: Sarah Chen (Senior UX Researcher at Stripe)',
        type: 'cold_call',
        description: 'Reach out for a 15-min coffee chat about transitioning into UX research',
        contactInfo: 'LinkedIn: linkedin.com/in/sarahchen-ux',
        priority: 'high',
        completed: false,
      },
      {
        id: 't4',
        title: 'Project Idea: User Research Portfolio Piece',
        type: 'project_idea',
        description: 'Conduct a usability study on a local small business website and document findings',
        priority: 'medium',
        completed: false,
      },
      {
        id: 't5',
        title: 'UXR Conference 2024',
        type: 'conference',
        description: 'Annual User Experience Research conference with workshops',
        date: '2024-05-15',
        location: 'Austin, TX / Virtual',
        priority: 'medium',
        completed: false,
      },
    ],
  },
  {
    id: '4',
    title: 'Portfolio Project 1',
    description: 'Complete a full case study for a mobile app redesign.',
    phase: 2,
    status: 'locked',
    type: 'project',
    resources: [
      {
        title: 'Case Study Template',
        type: 'Template',
        url: '#',
      },
    ],
    tinyEvents: [
      {
        id: 't6',
        title: 'Project Idea: Redesign a Popular App',
        type: 'project_idea',
        description: 'Choose an app you use daily with UX issues. Document problems, propose solutions, create high-fidelity mockups.',
        priority: 'high',
        completed: false,
      },
      {
        id: 't7',
        title: 'Cold Call: Design Lead for Feedback',
        type: 'cold_call',
        description: 'After completing your case study, reach out to a design lead for portfolio feedback',
        contactInfo: 'Find designers via ADPList.org',
        priority: 'medium',
        completed: false,
      },
    ],
  },
  {
    id: '5',
    title: 'Interaction Design',
    description: 'Master micro-interactions, animations, and motion design principles.',
    phase: 2,
    status: 'locked',
    type: 'course',
    resources: [
      {
        title: 'Motion Design Masterclass',
        type: 'Course',
        url: '#',
        duration: '6 weeks',
      },
    ],
    tinyEvents: [
      {
        id: 't8',
        title: 'Awwwards Conference',
        type: 'conference',
        description: 'Digital design awards conference focused on cutting-edge web design and interaction',
        date: '2024-09-12',
        location: 'Amsterdam / Online',
        priority: 'medium',
        completed: false,
      },
      {
        id: 't9',
        title: 'Project Idea: Animated Onboarding Flow',
        type: 'project_idea',
        description: 'Design and prototype an engaging onboarding experience with micro-interactions using Principle or After Effects',
        priority: 'high',
        completed: false,
      },
    ],
  },
  {
    id: '6',
    title: 'Design Systems',
    description: 'Learn to create and maintain scalable design systems.',
    phase: 2,
    status: 'locked',
    type: 'course',
    resources: [
      {
        title: 'Building Design Systems',
        type: 'Course',
        url: '#',
        duration: '4 weeks',
      },
    ],
    tinyEvents: [
      {
        id: 't10',
        title: 'Clarity Conference',
        type: 'conference',
        description: 'Design systems conference with workshops on component libraries and documentation',
        date: '2024-10-20',
        location: 'San Francisco',
        priority: 'high',
        completed: false,
      },
      {
        id: 't11',
        title: 'Cold Call: Dan Mall (Design System Expert)',
        type: 'cold_call',
        description: 'Reach out for advice on design system architecture and career paths',
        contactInfo: 'Twitter: @danmall',
        priority: 'medium',
        completed: false,
      },
    ],
  },
  {
    id: '7',
    title: 'Portfolio Project 2',
    description: 'Create a comprehensive design system for a SaaS product.',
    phase: 3,
    status: 'locked',
    type: 'project',
    resources: [],
    tinyEvents: [
      {
        id: 't12',
        title: 'Project Idea: Open Source Design System',
        type: 'project_idea',
        description: 'Contribute to an open source design system or create your own public design system on Figma Community',
        priority: 'high',
        completed: false,
      },
    ],
  },
  {
    id: '8',
    title: 'Freelance Projects',
    description: 'Complete 3 paid freelance projects to build real-world experience.',
    phase: 3,
    status: 'locked',
    type: 'project',
    resources: [
      {
        title: 'Toptal',
        type: 'Platform',
        url: 'https://toptal.com',
      },
      {
        title: 'Dribbble Jobs',
        type: 'Platform',
        url: 'https://dribbble.com/jobs',
      },
    ],
    tinyEvents: [
      {
        id: 't13',
        title: 'Cold Call: Local Startup Founders',
        type: 'cold_call',
        description: 'Reach out to 5 local startups offering discounted design services to build portfolio',
        contactInfo: 'Check AngelList, local startup incubators',
        priority: 'high',
        completed: false,
      },
      {
        id: 't14',
        title: 'Local Startup Weekend',
        type: 'workshop',
        description: 'Participate as a designer in a startup weekend to network and gain rapid prototyping experience',
        date: '2024-11-08',
        location: 'Check startupweekend.org',
        priority: 'medium',
        completed: false,
      },
    ],
  },
  {
    id: '9',
    title: 'Industry Networking',
    description: 'Attend 5 design events and connect with 20+ designers.',
    phase: 3,
    status: 'locked',
    type: 'networking',
    resources: [
      {
        title: 'Config by Figma',
        type: 'Event',
        url: 'https://config.figma.com',
      },
    ],
    tinyEvents: [
      {
        id: 't15',
        title: 'Into Design Systems Conference',
        type: 'conference',
        description: 'European design systems conference with hands-on workshops',
        date: '2024-11-14',
        location: 'Helsinki / Online',
        priority: 'medium',
        completed: false,
      },
      {
        id: 't16',
        title: 'UXPA International Conference',
        type: 'conference',
        description: 'User Experience Professionals Association annual conference',
        date: '2024-06-04',
        location: 'San Diego',
        priority: 'high',
        completed: false,
      },
      {
        id: 't17',
        title: 'Cold Call: 3 Design Directors',
        type: 'cold_call',
        description: 'Identify and reach out to design directors at companies you admire for informational interviews',
        contactInfo: 'Use LinkedIn or Twitter DMs',
        priority: 'high',
        completed: false,
      },
    ],
  },
  {
    id: '10',
    title: 'Job Applications',
    description: 'Apply to 20+ Product Designer positions at target companies.',
    phase: 4,
    status: 'locked',
    type: 'project',
    resources: [],
    tinyEvents: [
      {
        id: 't18',
        title: 'Cold Call: Hiring Managers',
        type: 'cold_call',
        description: 'Before applying, reach out to hiring managers or team members at target companies',
        contactInfo: 'LinkedIn, company websites',
        priority: 'high',
        completed: false,
      },
      {
        id: 't19',
        title: 'Project Idea: Design Challenge Solutions',
        type: 'project_idea',
        description: 'Complete 3-5 public design challenges (like UX Challenge) to show problem-solving skills',
        priority: 'medium',
        completed: false,
      },
      {
        id: 't20',
        title: 'Rosenfeld Media Enterprise UX Conference',
        type: 'conference',
        description: 'Enterprise-focused UX conference, great for networking with corporate design teams',
        date: '2024-05-01',
        location: 'Virtual',
        priority: 'medium',
        completed: false,
      },
    ],
  },
];

const eventTypeConfig = {
  conference: { icon: MapPin, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30', label: 'Conference' },
  cold_call: { icon: Phone, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', label: 'Cold Call' },
  project_idea: { icon: Lightbulb, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30', label: 'Project Idea' },
  networking: { icon: MessageSquare, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30', label: 'Networking' },
  workshop: { icon: Zap, color: 'text-pink-600 bg-pink-100 dark:bg-pink-900/30', label: 'Workshop' },
};

const priorityColors = {
  high: 'border-l-red-500',
  medium: 'border-l-yellow-500',
  low: 'border-l-green-500',
};

export default function RoadmapPage() {
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [activePhase, setActivePhase] = useState(1);
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({});
  const [isListView, setIsListView] = useState(false);

  const completedCount = milestones.filter((m) => m.status === 'completed').length;
  const totalCount = milestones.length;
  const progress = Math.round((completedCount / totalCount) * 100);

  const typeIcons = {
    course: <BookOpen className="w-4 h-4" />,
    project: <Code className="w-4 h-4" />,
    certification: <Award className="w-4 h-4" />,
    networking: <Users className="w-4 h-4" />,
  };

  const typeColors = {
    course: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    project: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    certification: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    networking: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  };

  const toggleEventExpand = (milestoneId: string) => {
    setExpandedEvents((prev) => ({ ...prev, [milestoneId]: !prev[milestoneId] }));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-display font-bold text-gray-900 dark:text-white">Your Roadmap</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Product Designer Path</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{progress}% Complete</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {completedCount} of {totalCount} milestones
                </p>
              </div>
              <Progress value={progress} className="w-32" variant="gradient" />
              <button
                onClick={() => setIsListView(!isListView)}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                title={isListView ? 'Switch to visual view' : 'Switch to list view'}
              >
                {isListView ? (
                  <Map className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                ) : (
                  <List className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                )}
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Main content with sidebar */}
      <div className="flex h-[calc(100vh-64px)]">
        {/* Main content area */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-5xl mx-auto">
            {/* Visual Roadmap View */}
            {!isListView && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <VisualRoadmap
                  milestones={milestones}
                  onMilestoneClick={(milestone) => setSelectedMilestone(milestone)}
                  onToggleView={() => setIsListView(true)}
                  isListView={isListView}
                />
              </motion.div>
            )}

            {/* List View - Phase Navigation */}
            {isListView && (
              <>
                <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
                  {phases.map((phase, index) => (
                    <button
                      key={phase.id}
                      onClick={() => setActivePhase(phase.id)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all min-w-[200px]',
                        activePhase === phase.id
                          ? 'bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-500'
                          : 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                    >
                      <div
                        className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                          activePhase === phase.id
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                        )}
                      >
                        {phase.id}
                      </div>
                      <div className="text-left">
                        <p
                          className={cn(
                            'font-semibold',
                            activePhase === phase.id ? 'text-primary-700 dark:text-primary-300' : 'text-gray-900 dark:text-white'
                          )}
                        >
                          {phase.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{phase.description}</p>
                      </div>
                      {index < phases.length - 1 && (
                        <ChevronRight className="w-5 h-5 text-gray-300 dark:text-gray-600 ml-auto" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {/* Milestones List */}
                  <div className="md:col-span-2">
                    <div className="space-y-4">
                      {milestones
                        .filter((m) => m.phase === activePhase)
                        .map((milestone, index) => (
                          <motion.div
                            key={milestone.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <Card
                              hover={milestone.status !== 'locked'}
                              className={cn(
                                'cursor-pointer transition-all',
                                selectedMilestone?.id === milestone.id && 'ring-2 ring-primary-500',
                                milestone.status === 'locked' && 'opacity-60'
                              )}
                              onClick={() =>
                                milestone.status !== 'locked' && setSelectedMilestone(milestone)
                              }
                            >
                              <CardContent className="p-4">
                                <div className="flex items-start gap-4">
                                  <div
                                    className={cn(
                                      'w-10 h-10 rounded-full flex items-center justify-center',
                                      milestone.status === 'completed'
                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                        : milestone.status === 'in_progress'
                                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                                    )}
                                  >
                                    {milestone.status === 'completed' ? (
                                      <CheckCircle className="w-5 h-5" />
                                    ) : milestone.status === 'in_progress' ? (
                                      <Clock className="w-5 h-5" />
                                    ) : (
                                      <Circle className="w-5 h-5" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h3 className="font-semibold text-gray-900 dark:text-white">{milestone.title}</h3>
                                      <span
                                        className={cn(
                                          'px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1',
                                          typeColors[milestone.type]
                                        )}
                                      >
                                        {typeIcons[milestone.type]}
                                        {milestone.type}
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{milestone.description}</p>
                                    {milestone.targetDate && (
                                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                        <Calendar className="w-3 h-3" />
                                        Target: {new Date(milestone.targetDate).toLocaleDateString()}
                                      </div>
                                    )}

                                    {/* Tiny Events Preview */}
                                    {milestone.tinyEvents && milestone.tinyEvents.length > 0 && (
                                      <div className="mt-3">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleEventExpand(milestone.id);
                                          }}
                                          className="flex items-center gap-2 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                                        >
                                          <Zap className="w-3 h-3" />
                                          {milestone.tinyEvents.length} action items
                                          {expandedEvents[milestone.id] ? (
                                            <ChevronUp className="w-3 h-3" />
                                          ) : (
                                            <ChevronDown className="w-3 h-3" />
                                          )}
                                        </button>

                                        <AnimatePresence>
                                          {expandedEvents[milestone.id] && (
                                            <motion.div
                                              initial={{ height: 0, opacity: 0 }}
                                              animate={{ height: 'auto', opacity: 1 }}
                                              exit={{ height: 0, opacity: 0 }}
                                              transition={{ duration: 0.2 }}
                                              className="overflow-hidden"
                                            >
                                              <div className="mt-3 space-y-2">
                                                {milestone.tinyEvents.map((event) => {
                                                  const EventIcon = eventTypeConfig[event.type].icon;
                                                  return (
                                                    <div
                                                      key={event.id}
                                                      className={cn(
                                                        'flex items-start gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 border-l-4',
                                                        priorityColors[event.priority],
                                                        event.completed && 'opacity-50'
                                                      )}
                                                      onClick={(e) => e.stopPropagation()}
                                                    >
                                                      <div className={cn('p-1 rounded', eventTypeConfig[event.type].color)}>
                                                        <EventIcon className="w-3 h-3" />
                                                      </div>
                                                      <div className="flex-1 min-w-0">
                                                        <p className={cn(
                                                          'text-xs font-medium text-gray-900 dark:text-white truncate',
                                                          event.completed && 'line-through'
                                                        )}>
                                                          {event.title}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                          {eventTypeConfig[event.type].label}
                                                          {event.date && ` • ${new Date(event.date).toLocaleDateString()}`}
                                                        </p>
                                                      </div>
                                                      <input
                                                        type="checkbox"
                                                        checked={event.completed}
                                                        onChange={() => {}}
                                                        className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500"
                                                      />
                                                    </div>
                                                  );
                                                })}
                                              </div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                    )}
                                  </div>
                                  <ChevronRight className="w-5 h-5 text-gray-400" />
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                    </div>
                  </div>

                  {/* Milestone Details */}
                  <div>
                    {selectedMilestone ? (
                      <motion.div
                        key={selectedMilestone.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <Card className="sticky top-24">
                          <CardHeader>
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'px-2 py-1 rounded text-xs font-medium flex items-center gap-1',
                                  typeColors[selectedMilestone.type]
                                )}
                              >
                                {typeIcons[selectedMilestone.type]}
                                {selectedMilestone.type}
                              </span>
                              <Badge
                                variant={
                                  selectedMilestone.status === 'completed'
                                    ? 'success'
                                    : selectedMilestone.status === 'in_progress'
                                    ? 'primary'
                                    : 'default'
                                }
                              >
                                {selectedMilestone.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <CardTitle className="mt-2">{selectedMilestone.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">{selectedMilestone.description}</p>

                            {selectedMilestone.resources.length > 0 && (
                              <>
                                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Resources</h4>
                                <div className="space-y-3 mb-6">
                                  {selectedMilestone.resources.map((resource, index) => (
                                    <a
                                      key={index}
                                      href={resource.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                      <div>
                                        <p className="font-medium text-gray-900 dark:text-white">{resource.title}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                          {resource.type}
                                          {resource.duration && ` • ${resource.duration}`}
                                        </p>
                                      </div>
                                      <ExternalLink className="w-4 h-4 text-gray-400" />
                                    </a>
                                  ))}
                                </div>
                              </>
                            )}

                            {/* Tiny Events Section */}
                            {selectedMilestone.tinyEvents && selectedMilestone.tinyEvents.length > 0 && (
                              <>
                                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                  <Zap className="w-4 h-4 text-yellow-500" />
                                  Action Items
                                </h4>
                                <div className="space-y-3">
                                  {selectedMilestone.tinyEvents.map((event) => {
                                    const EventIcon = eventTypeConfig[event.type].icon;
                                    return (
                                      <div
                                        key={event.id}
                                        className={cn(
                                          'p-3 rounded-lg border-l-4 bg-gray-50 dark:bg-gray-700/50',
                                          priorityColors[event.priority]
                                        )}
                                      >
                                        <div className="flex items-start gap-3">
                                          <div className={cn('p-1.5 rounded', eventTypeConfig[event.type].color)}>
                                            <EventIcon className="w-4 h-4" />
                                          </div>
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                              <p className="font-medium text-gray-900 dark:text-white text-sm">{event.title}</p>
                                              <Badge size="sm" variant={event.priority === 'high' ? 'error' : event.priority === 'medium' ? 'warning' : 'default'}>
                                                {event.priority}
                                              </Badge>
                                            </div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{event.description}</p>
                                            {event.date && (
                                              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(event.date).toLocaleDateString()}
                                              </div>
                                            )}
                                            {event.location && (
                                              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                <MapPin className="w-3 h-3" />
                                                {event.location}
                                              </div>
                                            )}
                                            {event.contactInfo && (
                                              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                <Phone className="w-3 h-3" />
                                                {event.contactInfo}
                                              </div>
                                            )}
                                          </div>
                                          <input
                                            type="checkbox"
                                            checked={event.completed}
                                            onChange={() => {}}
                                            className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500"
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </>
                            )}

                            {selectedMilestone.status === 'in_progress' && (
                              <Button className="w-full mt-6">Mark as Complete</Button>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    ) : (
                      <Card className="sticky top-24">
                        <CardContent className="py-12 text-center">
                          <Target className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                          <p className="text-gray-500 dark:text-gray-400">Select a milestone to see details</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </main>

        {/* Micro To-Dos Panel - Persistent right sidebar */}
        <aside className="hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <MicroTodoPanel milestones={milestones} className="h-full" />
        </aside>
      </div>
    </div>
  );
}
