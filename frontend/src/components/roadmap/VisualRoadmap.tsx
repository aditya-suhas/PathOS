'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Checkpoint } from './Checkpoint';
import { RoadmapAvatar } from './RoadmapAvatar';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  List,
  Map,
  ChevronRight,
  X,
  ExternalLink,
  Calendar,
  Zap,
} from 'lucide-react';

interface TinyEvent {
  id: string;
  title: string;
  type: 'conference' | 'cold_call' | 'project_idea' | 'networking' | 'workshop';
  description: string;
  date?: string;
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

interface VisualRoadmapProps {
  milestones: Milestone[];
  onMilestoneClick?: (milestone: Milestone) => void;
  onToggleView?: () => void;
  isListView?: boolean;
}

// Phase configurations with themed backgrounds
const phaseConfigs = [
  {
    id: 1,
    name: 'Foundation Valley',
    description: 'Build core skills',
    gradient: 'from-emerald-200 via-green-100 to-emerald-200 dark:from-emerald-950 dark:via-green-900 dark:to-emerald-950',
    accentColor: 'emerald',
    yRange: [75, 85],
  },
  {
    id: 2,
    name: 'Skill Hills',
    description: 'Develop expertise',
    gradient: 'from-blue-200 via-cyan-100 to-blue-200 dark:from-blue-950 dark:via-cyan-900 dark:to-blue-950',
    accentColor: 'blue',
    yRange: [50, 65],
  },
  {
    id: 3,
    name: 'Experience Mountain',
    description: 'Build portfolio',
    gradient: 'from-purple-200 via-violet-100 to-purple-200 dark:from-purple-950 dark:via-violet-900 dark:to-purple-950',
    accentColor: 'purple',
    yRange: [30, 45],
  },
  {
    id: 4,
    name: 'Launch Summit',
    description: 'Enter the field',
    gradient: 'from-amber-200 via-orange-100 to-amber-200 dark:from-amber-950 dark:via-orange-900 dark:to-amber-950',
    accentColor: 'amber',
    yRange: [10, 25],
  },
];

// Calculate checkpoint positions along a winding path
const calculateCheckpointPositions = (milestones: Milestone[]) => {
  const positions: Record<string, { x: number; y: number }> = {};

  milestones.forEach((milestone, index) => {
    const phaseConfig = phaseConfigs.find((p) => p.id === milestone.phase);
    const phaseMilestones = milestones.filter((m) => m.phase === milestone.phase);
    const indexInPhase = phaseMilestones.indexOf(milestone);
    const totalInPhase = phaseMilestones.length;

    // Calculate x position (spread across the width with some winding)
    const baseX = 15 + (indexInPhase / Math.max(totalInPhase - 1, 1)) * 70;
    const waveOffset = Math.sin(index * 0.8) * 8; // Slight wave pattern
    const x = baseX + waveOffset;

    // Calculate y position within phase's range
    const yRange = phaseConfig?.yRange || [50, 60];
    const ySpread = (indexInPhase % 2 === 0 ? -1 : 1) * 3; // Alternate up/down slightly
    const y = (yRange[0] + yRange[1]) / 2 + ySpread;

    positions[milestone.id] = { x, y };
  });

  return positions;
};

export function VisualRoadmap({
  milestones,
  onMilestoneClick,
  onToggleView,
  isListView = false,
}: VisualRoadmapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [checkpointPositions] = useState(() => calculateCheckpointPositions(milestones));

  // Find current progress position (first in_progress or first locked)
  const currentMilestoneIndex = milestones.findIndex((m) => m.status === 'in_progress');
  const currentMilestone = currentMilestoneIndex >= 0 ? milestones[currentMilestoneIndex] : null;
  const avatarPosition = currentMilestone
    ? checkpointPositions[currentMilestone.id]
    : { x: 10, y: 80 };

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 0.5));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleCheckpointClick = (milestone: Milestone) => {
    setSelectedMilestone(milestone);
    onMilestoneClick?.(milestone);
  };

  const handleJumpToCurrent = () => {
    if (currentMilestone) {
      const pos = checkpointPositions[currentMilestone.id];
      // Center the current milestone
      setPan({
        x: (50 - pos.x) * 5 * zoom,
        y: (50 - pos.y) * 3 * zoom,
      });
    }
  };

  // Generate SVG path for the winding road
  const generateRoadPath = () => {
    const sortedMilestones = [...milestones].sort((a, b) => {
      if (a.phase !== b.phase) return a.phase - b.phase;
      return milestones.indexOf(a) - milestones.indexOf(b);
    });

    if (sortedMilestones.length < 2) return '';

    const points = sortedMilestones.map((m) => checkpointPositions[m.id]);
    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      // Create smooth curves between points
      const midX = (prev.x + curr.x) / 2;
      const midY = (prev.y + curr.y) / 2;
      const controlX1 = prev.x + (midX - prev.x) * 0.5;
      const controlY1 = prev.y;
      const controlX2 = midX;
      const controlY2 = curr.y - (curr.y - midY) * 0.5;
      path += ` C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${curr.x} ${curr.y}`;
    }

    return path;
  };

  // Calculate progress percentage along the road
  const calculateProgress = () => {
    const completedCount = milestones.filter((m) => m.status === 'completed').length;
    return (completedCount / milestones.length) * 100;
  };

  return (
    <div className="relative w-full h-[600px] overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
      {/* Background layers by phase */}
      <div className="absolute inset-0">
        {phaseConfigs.map((phase, index) => (
          <div
            key={phase.id}
            className={cn(
              'absolute w-full bg-gradient-to-r',
              phase.gradient
            )}
            style={{
              top: `${index * 25}%`,
              height: '26%',
            }}
          >
            {/* Phase label */}
            <div className="absolute left-4 top-2 text-xs font-semibold text-gray-600 dark:text-gray-400 opacity-60">
              {phase.name}
            </div>
          </div>
        ))}
      </div>

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Trees/clouds decorations */}
        <div className="absolute bottom-[15%] left-[5%] text-4xl opacity-30">🌲</div>
        <div className="absolute bottom-[18%] left-[15%] text-3xl opacity-20">🌲</div>
        <div className="absolute bottom-[20%] right-[10%] text-4xl opacity-30">🌳</div>
        <div className="absolute top-[5%] right-[20%] text-2xl opacity-40">☀️</div>
        <div className="absolute top-[15%] left-[30%] text-xl opacity-30">☁️</div>
        <div className="absolute top-[10%] right-[40%] text-xl opacity-20">☁️</div>
        <div className="absolute bottom-[30%] left-[25%] text-3xl opacity-20">⛰️</div>
        <div className="absolute bottom-[45%] right-[30%] text-4xl opacity-25">⛰️</div>
        <div className="absolute top-[8%] left-[45%] text-3xl opacity-40">🏁</div>
      </div>

      {/* Road canvas */}
      <div
        ref={containerRef}
        className={cn(
          'absolute inset-0 cursor-grab',
          isDragging && 'cursor-grabbing'
        )}
        style={{
          transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
          transformOrigin: 'center center',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Road path SVG */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Road shadow */}
          <path
            d={generateRoadPath()}
            fill="none"
            stroke="rgba(0,0,0,0.1)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(0.5, 0.5)"
          />
          {/* Road base */}
          <path
            d={generateRoadPath()}
            fill="none"
            stroke="#6B7280"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-gray-600"
          />
          {/* Road progress (completed portion) */}
          <path
            d={generateRoadPath()}
            fill="none"
            stroke="url(#progressGradient)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${calculateProgress()} 100`}
          />
          {/* Road center line (dashed) */}
          <path
            d={generateRoadPath()}
            fill="none"
            stroke="#FCD34D"
            strokeWidth="0.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="2 2"
          />
          {/* Gradient definition */}
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>

        {/* Checkpoints */}
        {milestones.map((milestone, index) => (
          <Checkpoint
            key={milestone.id}
            id={milestone.id}
            title={milestone.title}
            phase={milestone.phase}
            status={milestone.status}
            type={milestone.type}
            position={checkpointPositions[milestone.id]}
            isSelected={selectedMilestone?.id === milestone.id}
            onClick={() => handleCheckpointClick(milestone)}
            isLaunchPoint={index === milestones.length - 1}
          />
        ))}

        {/* User avatar */}
        <RoadmapAvatar
          position={avatarPosition}
          isAnimating={!!currentMilestone}
        />
      </div>

      {/* Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          title="Zoom in"
        >
          <ZoomIn className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          title="Zoom out"
        >
          <ZoomOut className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={handleReset}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          title="Reset view"
        >
          <Maximize2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <div className="w-full h-px bg-gray-200 dark:bg-gray-700" />
        <button
          onClick={onToggleView}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          title={isListView ? 'Visual view' : 'List view'}
        >
          {isListView ? (
            <Map className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          ) : (
            <List className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>
      </div>

      {/* Jump to current button */}
      {currentMilestone && (
        <button
          onClick={handleJumpToCurrent}
          className="absolute bottom-4 right-4 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg shadow-md transition-colors flex items-center gap-2"
        >
          <span>Jump to current</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Progress indicator */}
      <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-md px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Progress
          </div>
          <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${calculateProgress()}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white">
            {Math.round(calculateProgress())}%
          </div>
        </div>
      </div>

      {/* Selected milestone sidebar */}
      <AnimatePresence>
        {selectedMilestone && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-0 right-0 bottom-0 w-80 bg-white dark:bg-gray-800 shadow-2xl border-l border-gray-200 dark:border-gray-700 overflow-y-auto"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {selectedMilestone.title}
                </h3>
                <button
                  onClick={() => setSelectedMilestone(null)}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {selectedMilestone.description}
              </p>

              {selectedMilestone.targetDate && (
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <Calendar className="w-4 h-4" />
                  Target: {new Date(selectedMilestone.targetDate).toLocaleDateString()}
                </div>
              )}

              {selectedMilestone.resources.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Resources
                  </h4>
                  <div className="space-y-2">
                    {selectedMilestone.resources.map((resource, index) => (
                      <a
                        key={index}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {resource.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {resource.type}
                            {resource.duration && ` • ${resource.duration}`}
                          </p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {selectedMilestone.tinyEvents && selectedMilestone.tinyEvents.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    Action Items
                  </h4>
                  <div className="space-y-2">
                    {selectedMilestone.tinyEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        className={cn(
                          'p-2 rounded-lg border-l-4 bg-gray-50 dark:bg-gray-700/50',
                          event.priority === 'high' && 'border-l-red-500',
                          event.priority === 'medium' && 'border-l-yellow-500',
                          event.priority === 'low' && 'border-l-green-500'
                        )}
                      >
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {event.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {event.type.replace('_', ' ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
