'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';

export interface GraphNode {
  id: string;
  label: string;
  type: 'interest' | 'skill' | 'career' | 'trait' | 'topic';
  source: 'youtube' | 'spotify' | 'notion' | 'gmail' | 'chatgpt' | 'assessment' | 'conversation';
  weight: number;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  strength: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  totalNodes: number;
  totalEdges: number;
  sources: string[];
}

interface UseMemoryGraphReturn {
  nodes: GraphNode[];
  edges: GraphEdge[];
  loading: boolean;
  error: string | null;
  selectedNode: GraphNode | null;
  selectNode: (node: GraphNode | null) => void;
  sources: string[];
  refetch: () => void;
}

export function useMemoryGraph(): UseMemoryGraphReturn {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [simulatedNodes, setSimulatedNodes] = useState<GraphNode[]>([]);

  const { data, isLoading, error, refetch } = useQuery<GraphData>({
    queryKey: ['memory-graph'],
    queryFn: async () => {
      const response = await fetch('/api/supermemory/graph');
      if (!response.ok) {
        throw new Error('Failed to fetch graph data');
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Run force-directed layout simulation
  useEffect(() => {
    if (!data?.nodes || data.nodes.length === 0) {
      setSimulatedNodes([]);
      return;
    }

    // Initialize nodes with velocities
    const nodes = data.nodes.map((node) => ({
      ...node,
      vx: 0,
      vy: 0,
    }));

    // Simple force simulation
    const simulate = () => {
      const centerForce = 0.01;
      const repulsionForce = 1000;
      const attractionForce = 0.01;
      const damping = 0.9;

      // Apply forces
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        // Center force
        node.vx! -= node.x * centerForce;
        node.vy! -= node.y * centerForce;

        // Repulsion from other nodes
        for (let j = 0; j < nodes.length; j++) {
          if (i === j) continue;
          const other = nodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = repulsionForce / (dist * dist);
          node.vx! += (dx / dist) * force;
          node.vy! += (dy / dist) * force;
        }
      }

      // Attraction along edges
      data.edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (sourceNode && targetNode) {
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const force = attractionForce * edge.strength;
          sourceNode.vx! += dx * force;
          sourceNode.vy! += dy * force;
          targetNode.vx! -= dx * force;
          targetNode.vy! -= dy * force;
        }
      });

      // Apply velocity and damping
      nodes.forEach((node) => {
        node.vx! *= damping;
        node.vy! *= damping;
        node.x += node.vx!;
        node.y += node.vy!;

        // Constrain to bounds
        const maxRadius = 180;
        const dist = Math.sqrt(node.x * node.x + node.y * node.y);
        if (dist > maxRadius) {
          node.x = (node.x / dist) * maxRadius;
          node.y = (node.y / dist) * maxRadius;
        }
      });
    };

    // Run simulation for a few iterations
    for (let i = 0; i < 100; i++) {
      simulate();
    }

    setSimulatedNodes(nodes);
  }, [data]);

  const selectNode = useCallback((node: GraphNode | null) => {
    setSelectedNode(node);
  }, []);

  return {
    nodes: simulatedNodes,
    edges: data?.edges || [],
    loading: isLoading,
    error: error?.message || null,
    selectedNode,
    selectNode,
    sources: data?.sources || [],
    refetch,
  };
}
