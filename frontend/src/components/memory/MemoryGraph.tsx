'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, RefreshCw, ZoomIn, ZoomOut, X, Sparkles } from 'lucide-react';
import { useMemoryGraph, GraphNode as GraphNodeType } from '@/hooks/useMemoryGraph';
import { GraphNode } from './GraphNode';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';

interface MemoryGraphProps {
  className?: string;
  height?: number;
}

// Source legend configuration
const sourceLegend: Record<string, { color: string; label: string; icon: string }> = {
  youtube: { color: 'bg-red-500', label: 'YouTube', icon: '📺' },
  spotify: { color: 'bg-green-500', label: 'Spotify', icon: '🎵' },
  notion: { color: 'bg-gray-700', label: 'Notion', icon: '📝' },
  gmail: { color: 'bg-red-400', label: 'Gmail', icon: '📧' },
  chatgpt: { color: 'bg-teal-500', label: 'ChatGPT', icon: '🤖' },
  assessment: { color: 'bg-primary-500', label: 'Assessment', icon: '📊' },
  conversation: { color: 'bg-purple-500', label: 'Conversations', icon: '💬' },
};

export function MemoryGraph({ className, height = 350 }: MemoryGraphProps) {
  const { nodes, edges, loading, error, selectedNode, selectNode, sources, refetch } = useMemoryGraph();
  const [zoom, setZoom] = useState(1);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Calculate center of the SVG
  const width = 100; // percentage
  const svgWidth = 400;
  const svgHeight = height - 100; // Account for header and legend
  const centerX = svgWidth / 2;
  const centerY = svgHeight / 2;

  // Get connected node IDs for the selected node
  const connectedNodeIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();

    const connected = new Set<string>();
    edges.forEach((edge) => {
      if (edge.source === selectedNode.id) {
        connected.add(edge.target);
      }
      if (edge.target === selectedNode.id) {
        connected.add(edge.source);
      }
    });
    return connected;
  }, [selectedNode, edges]);

  if (isCollapsed) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={cn('bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4', className)}
      >
        <button
          onClick={() => setIsCollapsed(false)}
          className="w-full flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary-500" />
            <span className="font-semibold text-gray-900 dark:text-white">Your Knowledge Graph</span>
            <Badge variant="secondary" size="sm">{nodes.length} topics</Badge>
          </div>
          <span className="text-sm text-primary-600 dark:text-primary-400">Expand</span>
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden',
        className
      )}
      style={{ height }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Your Knowledge Graph</h3>
          {nodes.length > 0 && (
            <Badge variant="secondary" size="sm">{nodes.length} topics</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(Math.max(zoom - 0.2, 0.5))}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(Math.min(zoom + 0.2, 2))}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => refetch()}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            title="Refresh"
            disabled={loading}
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
          </button>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            title="Collapse"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Graph Area */}
      <div className="relative" style={{ height: svgHeight }}>
        {loading && nodes.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 text-primary-500 animate-spin mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading your knowledge...</p>
            </div>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-red-500 mb-2">Failed to load graph</p>
              <button
                onClick={() => refetch()}
                className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
              >
                Try again
              </button>
            </div>
          </div>
        ) : nodes.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center p-6">
              <Sparkles className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400 mb-1">No data yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Connect data sources to see your knowledge graph
              </p>
            </div>
          </div>
        ) : (
          <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="bg-gray-50 dark:bg-gray-900/50"
          >
            {/* Background pattern */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.5" className="fill-gray-200 dark:fill-gray-700" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Transform group for zoom */}
            <g transform={`translate(${centerX * (1 - zoom)}, ${centerY * (1 - zoom)}) scale(${zoom})`}>
              {/* Edges */}
              {edges.map((edge, index) => {
                const sourceNode = nodes.find((n) => n.id === edge.source);
                const targetNode = nodes.find((n) => n.id === edge.target);
                if (!sourceNode || !targetNode) return null;

                const isHighlighted =
                  selectedNode &&
                  (edge.source === selectedNode.id || edge.target === selectedNode.id);

                return (
                  <motion.line
                    key={`${edge.source}-${edge.target}-${index}`}
                    x1={centerX + sourceNode.x}
                    y1={centerY + sourceNode.y}
                    x2={centerX + targetNode.x}
                    y2={centerY + targetNode.y}
                    className={cn(
                      'stroke-gray-300 dark:stroke-gray-600',
                      isHighlighted && 'stroke-primary-400 dark:stroke-primary-500'
                    )}
                    strokeWidth={isHighlighted ? 2 : Math.max(edge.strength * 2, 0.5)}
                    strokeOpacity={selectedNode ? (isHighlighted ? 0.8 : 0.2) : 0.4}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: index * 0.01 }}
                  />
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => (
                <GraphNode
                  key={node.id}
                  node={node}
                  isSelected={selectedNode?.id === node.id}
                  isConnected={connectedNodeIds.has(node.id)}
                  onClick={() => selectNode(selectedNode?.id === node.id ? null : node)}
                  centerX={centerX}
                  centerY={centerY}
                />
              ))}
            </g>
          </svg>
        )}

        {/* Selected Node Info Panel */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute top-2 right-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 w-48"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">{selectedNode.type === 'career' ? '💼' : selectedNode.type === 'skill' ? '🔧' : selectedNode.type === 'trait' ? '🧠' : '✨'}</span>
                <button
                  onClick={() => selectNode(null)}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-3 h-3 text-gray-400" />
                </button>
              </div>
              <p className="font-medium text-gray-900 dark:text-white text-sm mb-1">
                {selectedNode.label}
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-2">
                <span className="capitalize">{selectedNode.type}</span>
                <span>•</span>
                <span>{connectedNodeIds.size} connections</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={cn('w-2 h-2 rounded-full', sourceLegend[selectedNode.source]?.color || 'bg-gray-400')} />
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  {sourceLegend[selectedNode.source]?.label || selectedNode.source}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Legend */}
      {sources.length > 0 && (
        <div className="flex items-center gap-4 px-4 py-2 border-t border-gray-200 dark:border-gray-700 overflow-x-auto">
          {sources.map((source) => {
            const legend = sourceLegend[source];
            if (!legend) return null;
            return (
              <div key={source} className="flex items-center gap-1.5 flex-shrink-0">
                <div className={cn('w-2.5 h-2.5 rounded-full', legend.color)} />
                <span className="text-xs text-gray-600 dark:text-gray-400">{legend.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export default MemoryGraph;
