'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, Play, RotateCcw, Check, Search, Zap, RefreshCw, ArrowRight, AlertCircle } from 'lucide-react';

interface CodeBlock {
  id: string;
  type: 'check' | 'do' | 'repeat' | 'compare' | 'store';
  label: string;
  description: string;
}

interface Scenario {
  id: string;
  title: string;
  problem: string;
  context: string;
  optimalSolution: string[];
  minBlocks: number;
}

interface BehavioralSignal {
  timestamp: number;
  action: 'select' | 'place' | 'reorder' | 'remove' | 'run' | 'reset' | 'submit';
  data?: any;
}

interface CodeFlowProps {
  onComplete: (result: {
    solution: string[];
    solutionEfficiency: number;
    revisionsCount: number;
    runsCount: number;
    timeToFirstSolution: number;
    timeSpent: number;
  }, signals: BehavioralSignal[]) => void;
}

const codeBlocks: CodeBlock[] = [
  { id: 'check-1', type: 'check', label: 'CHECK', description: 'If this is true...' },
  { id: 'check-2', type: 'check', label: 'CHECK', description: 'If this is true...' },
  { id: 'do-1', type: 'do', label: 'DO', description: 'Perform action' },
  { id: 'do-2', type: 'do', label: 'DO', description: 'Perform action' },
  { id: 'do-3', type: 'do', label: 'DO', description: 'Perform action' },
  { id: 'repeat-1', type: 'repeat', label: 'REPEAT', description: 'For each item...' },
  { id: 'repeat-2', type: 'repeat', label: 'REPEAT', description: 'For each item...' },
  { id: 'compare-1', type: 'compare', label: 'COMPARE', description: 'Which is greater?' },
  { id: 'store-1', type: 'store', label: 'REMEMBER', description: 'Save this value' },
];

const scenarios: Scenario[] = [
  {
    id: '1',
    title: 'Playlist Organizer',
    problem: 'Organize a music playlist by genre, then by most played',
    context: 'You have a playlist with songs of different genres. You want to group them by genre first, then within each genre, put the most played songs at the top.',
    optimalSolution: ['repeat-1', 'check-1', 'do-1', 'compare-1', 'do-2'],
    minBlocks: 4,
  },
  {
    id: '2',
    title: 'Closest Friend Finder',
    problem: 'Find which friend lives closest to you',
    context: 'You have a list of friends with their addresses. You need to figure out who lives nearest to your home.',
    optimalSolution: ['store-1', 'repeat-1', 'compare-1', 'check-1', 'do-1'],
    minBlocks: 4,
  },
  {
    id: '3',
    title: 'Task Prioritizer',
    problem: 'Sort tasks by deadline and importance',
    context: 'You have multiple tasks with deadlines and importance levels. You need to decide which to do first.',
    optimalSolution: ['repeat-1', 'check-1', 'compare-1', 'do-1', 'do-2'],
    minBlocks: 4,
  },
];

const blockColors: Record<string, string> = {
  check: 'bg-amber-100 dark:bg-amber-900/40 border-amber-400 dark:border-amber-600 text-amber-800 dark:text-amber-200',
  do: 'bg-blue-100 dark:bg-blue-900/40 border-blue-400 dark:border-blue-600 text-blue-800 dark:text-blue-200',
  repeat: 'bg-green-100 dark:bg-green-900/40 border-green-400 dark:border-green-600 text-green-800 dark:text-green-200',
  compare: 'bg-purple-100 dark:bg-purple-900/40 border-purple-400 dark:border-purple-600 text-purple-800 dark:text-purple-200',
  store: 'bg-pink-100 dark:bg-pink-900/40 border-pink-400 dark:border-pink-600 text-pink-800 dark:text-pink-200',
};

const blockIcons: Record<string, React.ReactNode> = {
  check: <Search className="w-4 h-4" />,
  do: <Zap className="w-4 h-4" />,
  repeat: <RefreshCw className="w-4 h-4" />,
  compare: <ArrowRight className="w-4 h-4" />,
  store: <Check className="w-4 h-4" />,
};

export function CodeFlow({ onComplete }: CodeFlowProps) {
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [solution, setSolution] = useState<CodeBlock[]>([]);
  const [availableBlocks, setAvailableBlocks] = useState<CodeBlock[]>(codeBlocks);
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(120);
  const [revisions, setRevisions] = useState(0);
  const [runs, setRuns] = useState(0);
  const [firstSolutionTime, setFirstSolutionTime] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<'success' | 'error' | null>(null);

  const currentScenario = scenarios[currentScenarioIndex];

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

  const handleBlockSelect = (block: CodeBlock) => {
    if (solution.find((b) => b.id === block.id)) return;

    recordSignal({
      action: 'select',
      data: { blockId: block.id, blockType: block.type, solutionLength: solution.length }
    });

    setSolution((prev) => [...prev, block]);
    setAvailableBlocks((prev) => prev.filter((b) => b.id !== block.id));

    if (firstSolutionTime === null && solution.length + 1 >= currentScenario.minBlocks) {
      setFirstSolutionTime(Date.now() - startTime);
    }
  };

  const handleBlockRemove = (blockId: string) => {
    const block = solution.find((b) => b.id === blockId);
    if (!block) return;

    recordSignal({
      action: 'remove',
      data: { blockId, blockType: block.type }
    });

    setSolution((prev) => prev.filter((b) => b.id !== blockId));
    setAvailableBlocks((prev) => [...prev, block]);
    setRevisions((prev) => prev + 1);
  };

  const handleReorder = (newOrder: CodeBlock[]) => {
    recordSignal({
      action: 'reorder',
      data: { newOrder: newOrder.map((b) => b.id) }
    });
    setSolution(newOrder);
    setRevisions((prev) => prev + 1);
  };

  const handleRun = () => {
    setIsRunning(true);
    setRuns((prev) => prev + 1);
    recordSignal({
      action: 'run',
      data: { solution: solution.map((b) => b.id), solutionLength: solution.length }
    });

    // Simulate running the solution
    setTimeout(() => {
      // Simple validation: check if solution has minimum required blocks
      const isValid = solution.length >= currentScenario.minBlocks;
      setRunResult(isValid ? 'success' : 'error');
      setIsRunning(false);

      setTimeout(() => setRunResult(null), 2000);
    }, 1500);
  };

  const handleReset = () => {
    recordSignal({ action: 'reset', data: { previousSolution: solution.map((b) => b.id) } });
    setAvailableBlocks(codeBlocks);
    setSolution([]);
    setRevisions((prev) => prev + 1);
    setRunResult(null);
  };

  const handleComplete = () => {
    // Calculate solution efficiency (how close to optimal)
    const solutionIds = solution.map((b) => b.type);
    const optimalTypes = currentScenario.optimalSolution.map((id) => {
      const block = codeBlocks.find((b) => b.id === id);
      return block?.type;
    }).filter((type): type is CodeBlock['type'] => type !== undefined);

    // Simple efficiency score: penalize for too few or too many blocks
    let efficiency = 100;
    const blockDiff = Math.abs(solution.length - currentScenario.minBlocks);
    efficiency -= blockDiff * 15;

    // Check if key block types are present
    const uniqueTypes = new Set(solutionIds);
    const requiredTypes = new Set(optimalTypes);
    requiredTypes.forEach((type) => {
      if (!uniqueTypes.has(type)) efficiency -= 10;
    });

    efficiency = Math.max(0, Math.min(100, efficiency));

    recordSignal({ action: 'submit', data: { finalSolution: solution.map((b) => b.id) } });

    onComplete({
      solution: solution.map((b) => b.id),
      solutionEfficiency: efficiency,
      revisionsCount: revisions,
      runsCount: runs,
      timeToFirstSolution: firstSolutionTime || Date.now() - startTime,
      timeSpent: Date.now() - startTime,
    }, signals);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Code Flow</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Build a logical solution using code blocks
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

      {/* Scenario Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary-50 to-indigo-50 dark:from-primary-900/30 dark:to-indigo-900/30 rounded-2xl p-6 mb-6 border border-primary-200 dark:border-primary-800"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {currentScenario.title}
        </h3>
        <p className="text-gray-700 dark:text-gray-300 font-medium mb-2">
          {currentScenario.problem}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {currentScenario.context}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Blocks */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Available Blocks</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Click to add to your solution</p>
          <div className="grid grid-cols-2 gap-2">
            {availableBlocks.map((block) => (
              <motion.button
                key={block.id}
                onClick={() => handleBlockSelect(block)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'p-3 rounded-xl border-2 text-left transition-all',
                  blockColors[block.type]
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  {blockIcons[block.type]}
                  <span className="font-bold text-sm">{block.label}</span>
                </div>
                <p className="text-xs opacity-80">{block.description}</p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Solution Area */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Your Solution</h3>
            <button
              onClick={handleReset}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          <div className="min-h-[240px] bg-gray-50 dark:bg-gray-900 rounded-xl p-3 border-2 border-dashed border-gray-200 dark:border-gray-700">
            {solution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                <p className="text-center">Click blocks to build your solution<br />Drag to reorder</p>
              </div>
            ) : (
              <Reorder.Group
                axis="y"
                values={solution}
                onReorder={handleReorder}
                className="space-y-2"
              >
                <AnimatePresence>
                  {solution.map((block, index) => (
                    <Reorder.Item
                      key={block.id}
                      value={block}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                    >
                      <div
                        className={cn(
                          'p-3 rounded-lg border-2 cursor-grab active:cursor-grabbing flex items-center justify-between',
                          blockColors[block.type]
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold opacity-60">{index + 1}.</span>
                          {blockIcons[block.type]}
                          <span className="font-semibold text-sm">{block.label}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBlockRemove(block.id);
                          }}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          &times;
                        </button>
                      </div>
                    </Reorder.Item>
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            )}
          </div>

          {/* Run Result */}
          <AnimatePresence>
            {runResult && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={cn(
                  'mt-3 p-3 rounded-lg flex items-center gap-2',
                  runResult === 'success'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                )}
              >
                {runResult === 'success' ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Solution looks good!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5" />
                    <span>Needs more blocks to solve the problem</span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {solution.length} blocks used • {revisions} revisions
        </div>
        <div className="flex gap-3">
          <motion.button
            onClick={handleRun}
            disabled={solution.length === 0 || isRunning}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              'px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors',
              solution.length === 0 || isRunning
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50'
            )}
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Test Solution
              </>
            )}
          </motion.button>
          <motion.button
            onClick={handleComplete}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors"
          >
            Finish
          </motion.button>
        </div>
      </div>

      {/* Block Legend */}
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {Object.entries(blockColors).map(([type, colors]) => (
          <div
            key={type}
            className={cn('px-3 py-1 rounded-full text-xs font-medium border-2 flex items-center gap-1', colors)}
          >
            {blockIcons[type]}
            {type.toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  );
}
