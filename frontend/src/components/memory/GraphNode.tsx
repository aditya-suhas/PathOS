'use client';

import { motion } from 'framer-motion';
import { GraphNode as GraphNodeType } from '@/hooks/useMemoryGraph';
import { cn } from '@/lib/utils';

interface GraphNodeProps {
  node: GraphNodeType;
  isSelected: boolean;
  isConnected: boolean;
  onClick: () => void;
  centerX: number;
  centerY: number;
}

// Source-based colors
const sourceColors: Record<string, { bg: string; border: string; text: string }> = {
  youtube: { bg: 'bg-red-500', border: 'border-red-400', text: 'text-red-600' },
  spotify: { bg: 'bg-green-500', border: 'border-green-400', text: 'text-green-600' },
  notion: { bg: 'bg-gray-700', border: 'border-gray-500', text: 'text-gray-600' },
  gmail: { bg: 'bg-red-400', border: 'border-red-300', text: 'text-red-500' },
  chatgpt: { bg: 'bg-teal-500', border: 'border-teal-400', text: 'text-teal-600' },
  assessment: { bg: 'bg-primary-500', border: 'border-primary-400', text: 'text-primary-600' },
  conversation: { bg: 'bg-purple-500', border: 'border-purple-400', text: 'text-purple-600' },
};

// Type-based icons
const typeIcons: Record<string, string> = {
  interest: '✨',
  skill: '🔧',
  career: '💼',
  trait: '🧠',
  topic: '📌',
};

export function GraphNode({
  node,
  isSelected,
  isConnected,
  onClick,
  centerX,
  centerY,
}: GraphNodeProps) {
  const colors = sourceColors[node.source] || sourceColors.conversation;
  const size = Math.min(Math.max(node.weight * 10 + 20, 24), 50);
  const x = centerX + node.x;
  const y = centerY + node.y;

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: isSelected || isConnected ? 1 : 0.8,
        scale: isSelected ? 1.2 : 1,
      }}
      whileHover={{ scale: 1.15 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      style={{ cursor: 'pointer' }}
      onClick={onClick}
    >
      {/* Glow effect for selected node */}
      {isSelected && (
        <motion.circle
          cx={x}
          cy={y}
          r={size + 8}
          className="fill-primary-400/30"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.2, opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      {/* Main circle */}
      <circle
        cx={x}
        cy={y}
        r={size}
        className={cn(
          colors.bg,
          isSelected ? 'stroke-white stroke-[3]' : isConnected ? 'stroke-white/50 stroke-2' : 'stroke-transparent'
        )}
      />

      {/* Type icon */}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: `${size * 0.6}px` }}
      >
        {typeIcons[node.type] || '•'}
      </text>

      {/* Label - shown below node */}
      {(isSelected || node.weight > 1) && (
        <text
          x={x}
          y={y + size + 14}
          textAnchor="middle"
          className={cn(
            'text-xs font-medium fill-gray-700 dark:fill-gray-300',
            isSelected && 'font-bold'
          )}
          style={{ fontSize: isSelected ? '12px' : '10px' }}
        >
          {node.label.length > 15 ? `${node.label.slice(0, 15)}...` : node.label}
        </text>
      )}
    </motion.g>
  );
}

export default GraphNode;
