'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle, AlertTriangle, MousePointer } from 'lucide-react';
import { Button } from '@/components/ui';

interface DesignIssue {
  id: string;
  type: 'alignment' | 'spacing' | 'color' | 'typography' | 'hierarchy';
  x: number;
  y: number;
  width: number;
  height: number;
  description: string;
}

interface BehavioralSignal {
  timestamp: number;
  action: 'click' | 'found' | 'miss' | 'hover' | 'submit';
  position?: { x: number; y: number };
  issueId?: string;
}

interface DesignDebuggerProps {
  onComplete: (result: {
    foundIssues: string[];
    totalIssues: number;
    signals: BehavioralSignal[];
    accuracy: number;
    timeSpent: number;
  }) => void;
}

const designIssues: DesignIssue[] = [
  {
    id: '1',
    type: 'alignment',
    x: 15,
    y: 25,
    width: 8,
    height: 5,
    description: 'Button misaligned with text',
  },
  {
    id: '2',
    type: 'spacing',
    x: 60,
    y: 40,
    width: 15,
    height: 10,
    description: 'Inconsistent padding between cards',
  },
  {
    id: '3',
    type: 'color',
    x: 35,
    y: 70,
    width: 12,
    height: 6,
    description: 'Low contrast text',
  },
  {
    id: '4',
    type: 'typography',
    x: 70,
    y: 15,
    width: 20,
    height: 5,
    description: 'Inconsistent font size',
  },
  {
    id: '5',
    type: 'hierarchy',
    x: 10,
    y: 55,
    width: 25,
    height: 8,
    description: 'Unclear visual hierarchy',
  },
];

export function DesignDebugger({ onComplete }: DesignDebuggerProps) {
  const [found, setFound] = useState<Set<string>>(new Set());
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(120);
  const [misses, setMisses] = useState(0);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleComplete();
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

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    recordSignal({ action: 'click', position: { x, y } });

    // Check if click is within any issue area
    const clickedIssue = designIssues.find(
      (issue) =>
        x >= issue.x &&
        x <= issue.x + issue.width &&
        y >= issue.y &&
        y <= issue.y + issue.height &&
        !found.has(issue.id)
    );

    if (clickedIssue) {
      setFound((prev) => new Set(Array.from(prev).concat(clickedIssue.id)));
      recordSignal({ action: 'found', issueId: clickedIssue.id });

      if (found.size + 1 === designIssues.length) {
        handleComplete();
      }
    } else {
      setMisses((prev) => prev + 1);
      recordSignal({ action: 'miss', position: { x, y } });
    }
  };

  const handleComplete = () => {
    const totalClicks = found.size + misses;
    const accuracy = totalClicks > 0 ? (found.size / totalClicks) * 100 : 0;

    onComplete({
      foundIssues: Array.from(found),
      totalIssues: designIssues.length,
      signals,
      accuracy,
      timeSpent: Date.now() - startTime,
    });
  };

  const issueTypeIcons = {
    alignment: '↔️',
    spacing: '📏',
    color: '🎨',
    typography: '🔤',
    hierarchy: '📊',
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900">Design Debugger</h2>
          <p className="text-gray-600">
            Found {found.size} of {designIssues.length} issues
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            {showHint ? 'Hide hint' : 'Show hint'}
          </button>
          <div
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-full font-medium',
              timeLeft <= 30 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
            )}
          >
            <Clock className="w-4 h-4" />
            {timeLeft}s
          </div>
        </div>
      </div>

      {showHint && (
        <div className="mb-4 p-3 bg-amber-50 rounded-lg text-amber-800 text-sm">
          <AlertTriangle className="w-4 h-4 inline mr-2" />
          Look for: alignment issues, inconsistent spacing, color contrast problems, typography
          inconsistencies, and unclear visual hierarchy.
        </div>
      )}

      {/* Mock UI Canvas */}
      <div
        className="relative bg-white rounded-2xl shadow-lg overflow-hidden cursor-crosshair"
        style={{ aspectRatio: '16/9' }}
        onClick={handleCanvasClick}
      >
        {/* Mock UI Elements */}
        <div className="absolute inset-0 p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-500 rounded-lg" />
              <div className="w-24 h-4 bg-gray-900 rounded" />
            </div>
            <div className="flex gap-4">
              <div className="w-16 h-3 bg-gray-400 rounded" />
              <div className="w-16 h-3 bg-gray-400 rounded" />
              <div className="w-20 h-8 bg-primary-500 rounded-lg" style={{ marginTop: '-3px' }} />{' '}
              {/* Misaligned */}
            </div>
          </div>

          {/* Hero */}
          <div className="flex gap-8 mb-8">
            <div className="flex-1">
              <div className="w-3/4 h-6 bg-gray-900 rounded mb-3" style={{ fontSize: '24px' }} />
              <div className="w-full h-3 bg-gray-300 rounded mb-2" />
              <div className="w-5/6 h-3 bg-gray-300 rounded mb-4" />
              <div className="w-28 h-10 bg-primary-500 rounded-lg" />
            </div>
            <div className="w-1/3 h-40 bg-gray-200 rounded-xl" />
          </div>

          {/* Cards with spacing issues */}
          <div className="flex gap-4">
            <div className="flex-1 p-4 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 bg-primary-200 rounded mb-3" />
              <div className="w-3/4 h-4 bg-gray-700 rounded mb-2" />
              <div className="w-full h-2 bg-gray-300 rounded" />
            </div>
            <div className="flex-1 p-6 bg-gray-50 rounded-xl">
              {' '}
              {/* Different padding */}
              <div className="w-8 h-8 bg-primary-200 rounded mb-3" />
              <div className="w-3/4 h-4 bg-gray-700 rounded mb-2" />
              <div className="w-full h-2 bg-gray-300 rounded" />
            </div>
            <div className="flex-1 p-4 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 bg-primary-200 rounded mb-3" />
              <div className="w-3/4 h-4 bg-gray-700 rounded mb-2" />
              <div className="w-full h-2 bg-gray-300 rounded" />
            </div>
          </div>

          {/* Low contrast text */}
          <div className="mt-6 p-4 bg-gray-100 rounded-xl">
            <div className="text-gray-400 text-sm">This text has low contrast</div>{' '}
            {/* Low contrast */}
          </div>
        </div>

        {/* Found issue indicators */}
        {Array.from(found).map((issueId) => {
          const issue = designIssues.find((i) => i.id === issueId)!;
          return (
            <motion.div
              key={issueId}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute flex items-center justify-center"
              style={{
                left: `${issue.x}%`,
                top: `${issue.y}%`,
                width: `${issue.width}%`,
                height: `${issue.height}%`,
              }}
            >
              <div className="absolute inset-0 bg-green-500/20 border-2 border-green-500 rounded" />
              <CheckCircle className="w-6 h-6 text-green-600 relative z-10" />
            </motion.div>
          );
        })}

        {/* Cursor indicator */}
        <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-black/70 text-white px-3 py-1.5 rounded-full text-sm">
          <MousePointer className="w-4 h-4" />
          Click to identify issues
        </div>
      </div>

      {/* Issue Types Legend */}
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        {Object.entries(issueTypeIcons).map(([type, icon]) => (
          <span key={type} className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
            {icon} {type.charAt(0).toUpperCase() + type.slice(1)}
          </span>
        ))}
      </div>

      {/* Stats */}
      <div className="mt-4 flex justify-center gap-6 text-sm text-gray-600">
        <span>Found: {found.size}/{designIssues.length}</span>
        <span>Misclicks: {misses}</span>
      </div>

      <div className="mt-6 text-center">
        <Button onClick={handleComplete}>
          Finish Early
        </Button>
      </div>
    </div>
  );
}
