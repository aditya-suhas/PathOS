'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, Sparkles, Users, Briefcase, Lightbulb, Shield, TrendingUp, Heart, Laptop, Palette, Coffee, Mountain, Building2, Leaf, BookOpen } from 'lucide-react';

interface CanvasElement {
  id: string;
  icon: string;
  label: string;
  category: 'collaboration' | 'independence' | 'creativity' | 'stability' | 'growth' | 'balance';
  x: number;
  y: number;
}

interface BehavioralSignal {
  timestamp: number;
  action: 'select' | 'place' | 'move' | 'remove' | 'submit';
  data?: any;
}

interface CreativeCanvasProps {
  onComplete: (result: {
    placedElements: CanvasElement[];
    elementsUsed: number;
    layoutStructured: boolean;
    collaborationElements: number;
    independenceElements: number;
    creativityElements: number;
    stabilityElements: number;
    growthElements: number;
    balanceElements: number;
    timeSpent: number;
  }, signals: BehavioralSignal[]) => void;
}

const availableElements = [
  { id: 'team', icon: 'Users', label: 'Team Collaboration', category: 'collaboration' as const },
  { id: 'meeting', icon: 'Building2', label: 'Office Environment', category: 'collaboration' as const },
  { id: 'coffee', icon: 'Coffee', label: 'Coffee Chats', category: 'collaboration' as const },
  { id: 'solo', icon: 'Laptop', label: 'Remote Work', category: 'independence' as const },
  { id: 'mountain', icon: 'Mountain', label: 'Quiet Focus', category: 'independence' as const },
  { id: 'book', icon: 'BookOpen', label: 'Self-Learning', category: 'independence' as const },
  { id: 'palette', icon: 'Palette', label: 'Creative Freedom', category: 'creativity' as const },
  { id: 'lightbulb', icon: 'Lightbulb', label: 'Innovation', category: 'creativity' as const },
  { id: 'sparkles', icon: 'Sparkles', label: 'New Ideas', category: 'creativity' as const },
  { id: 'shield', icon: 'Shield', label: 'Job Security', category: 'stability' as const },
  { id: 'briefcase', icon: 'Briefcase', label: 'Clear Structure', category: 'stability' as const },
  { id: 'heart', icon: 'Heart', label: 'Work-Life Balance', category: 'balance' as const },
  { id: 'leaf', icon: 'Leaf', label: 'Wellness', category: 'balance' as const },
  { id: 'growth', icon: 'TrendingUp', label: 'Career Growth', category: 'growth' as const },
];

const iconComponents: Record<string, React.ComponentType<{ className?: string }>> = {
  Users, Building2, Coffee, Laptop, Mountain, BookOpen, Palette, Lightbulb,
  Sparkles, Shield, Briefcase, Heart, Leaf, TrendingUp,
};

const categoryColors: Record<string, string> = {
  collaboration: 'bg-blue-100 dark:bg-blue-900/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300',
  independence: 'bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300',
  creativity: 'bg-pink-100 dark:bg-pink-900/40 border-pink-300 dark:border-pink-700 text-pink-700 dark:text-pink-300',
  stability: 'bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700 text-green-700 dark:text-green-300',
  growth: 'bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300',
  balance: 'bg-teal-100 dark:bg-teal-900/40 border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300',
};

export function CreativeCanvas({ onComplete }: CreativeCanvasProps) {
  const [placedElements, setPlacedElements] = useState<CanvasElement[]>([]);
  const [draggedElement, setDraggedElement] = useState<typeof availableElements[0] | null>(null);
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(90);
  const canvasRef = useRef<HTMLDivElement>(null);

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

  const handleDragStart = (element: typeof availableElements[0]) => {
    setDraggedElement(element);
    recordSignal({ action: 'select', data: { elementId: element.id, category: element.category } });
  };

  const handleDragEnd = () => {
    setDraggedElement(null);
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!draggedElement || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Check if already placed (max 1 of each)
    if (placedElements.find((el) => el.id === draggedElement.id)) {
      return;
    }

    const newElement: CanvasElement = {
      ...draggedElement,
      x: Math.max(5, Math.min(85, x)),
      y: Math.max(5, Math.min(85, y)),
    };

    setPlacedElements((prev) => [...prev, newElement]);
    recordSignal({
      action: 'place',
      data: {
        elementId: draggedElement.id,
        category: draggedElement.category,
        position: { x: newElement.x, y: newElement.y }
      }
    });
    setDraggedElement(null);
  };

  const handleElementClick = (elementId: string) => {
    const element = placedElements.find((el) => el.id === elementId);
    if (element) {
      setPlacedElements((prev) => prev.filter((el) => el.id !== elementId));
      recordSignal({ action: 'remove', data: { elementId, category: element.category } });
    }
  };

  const handleComplete = () => {
    // Calculate layout structure (check if elements are organized in a pattern)
    const layoutStructured = checkLayoutStructure(placedElements);

    // Count elements by category
    const categoryCounts = placedElements.reduce(
      (acc, el) => {
        acc[el.category] = (acc[el.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    onComplete({
      placedElements,
      elementsUsed: placedElements.length,
      layoutStructured,
      collaborationElements: categoryCounts.collaboration || 0,
      independenceElements: categoryCounts.independence || 0,
      creativityElements: categoryCounts.creativity || 0,
      stabilityElements: categoryCounts.stability || 0,
      growthElements: categoryCounts.growth || 0,
      balanceElements: categoryCounts.balance || 0,
      timeSpent: Date.now() - startTime,
    }, signals);
  };

  // Check if elements are arranged in a structured pattern (grid-like, clustered, etc.)
  const checkLayoutStructure = (elements: CanvasElement[]): boolean => {
    if (elements.length < 3) return false;

    // Check for alignment (vertical or horizontal)
    const xPositions = elements.map((el) => el.x);
    const yPositions = elements.map((el) => el.y);

    // Check if elements are roughly aligned (within 15% variance)
    const xVariance = Math.max(...xPositions) - Math.min(...xPositions);
    const yVariance = Math.max(...yPositions) - Math.min(...yPositions);

    // If elements are mostly in rows or columns, it's structured
    const hasHorizontalAlignment = yVariance < 40 && xVariance > 30;
    const hasVerticalAlignment = xVariance < 40 && yVariance > 30;

    // Check for grid-like pattern
    const xGroups = groupByProximity(xPositions, 20);
    const yGroups = groupByProximity(yPositions, 20);
    const hasGridPattern = xGroups > 1 && yGroups > 1;

    return hasHorizontalAlignment || hasVerticalAlignment || hasGridPattern;
  };

  const groupByProximity = (positions: number[], threshold: number): number => {
    const sorted = [...positions].sort((a, b) => a - b);
    let groups = 1;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - sorted[i - 1] > threshold) groups++;
    }
    return groups;
  };

  const IconComponent = (iconName: string) => {
    const Icon = iconComponents[iconName];
    return Icon ? <Icon className="w-5 h-5" /> : null;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Creative Canvas</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Build your ideal work environment vision board
          </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Element Palette */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Drag elements to canvas</h3>
            <div className="grid grid-cols-2 gap-2">
              {availableElements.map((element) => {
                const isUsed = placedElements.find((el) => el.id === element.id);
                return (
                  <motion.div
                    key={element.id}
                    draggable={!isUsed}
                    onDragStart={() => handleDragStart(element)}
                    onDragEnd={handleDragEnd}
                    whileHover={!isUsed ? { scale: 1.05 } : {}}
                    whileTap={!isUsed ? { scale: 0.95 } : {}}
                    className={cn(
                      'p-3 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all',
                      categoryColors[element.category],
                      isUsed && 'opacity-40 cursor-not-allowed'
                    )}
                  >
                    <div className="flex flex-col items-center gap-1 text-center">
                      {IconComponent(element.icon)}
                      <span className="text-xs font-medium">{element.label}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="lg:col-span-2">
          <div
            ref={canvasRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            className="relative bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-2xl shadow-lg h-96 border-2 border-dashed border-gray-300 dark:border-gray-600"
          >
            {placedElements.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-gray-500">
                <div className="text-center">
                  <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Drag and drop elements here</p>
                  <p className="text-sm">Click placed elements to remove</p>
                </div>
              </div>
            )}

            <AnimatePresence>
              {placedElements.map((element) => (
                <motion.div
                  key={element.id}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  onClick={() => handleElementClick(element.id)}
                  style={{
                    position: 'absolute',
                    left: `${element.x}%`,
                    top: `${element.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={cn(
                    'p-3 rounded-xl border-2 cursor-pointer hover:scale-110 transition-transform shadow-md',
                    categoryColors[element.category]
                  )}
                >
                  <div className="flex flex-col items-center gap-1 text-center">
                    {IconComponent(element.icon)}
                    <span className="text-xs font-medium whitespace-nowrap">{element.label}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Progress & Submit */}
      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {placedElements.length} elements placed
        </div>
        <motion.button
          onClick={handleComplete}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors"
        >
          Finish
        </motion.button>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {Object.entries(categoryColors).map(([category, colors]) => (
          <div
            key={category}
            className={cn('px-3 py-1 rounded-full text-xs font-medium border', colors)}
          >
            {category}
          </div>
        ))}
      </div>
    </div>
  );
}
