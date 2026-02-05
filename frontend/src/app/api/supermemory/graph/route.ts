import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { searchUserMemories, getUserProfileWithContext } from '@/lib/supermemory/client';

export const dynamic = 'force-dynamic';

interface GraphNode {
  id: string;
  label: string;
  type: 'interest' | 'skill' | 'career' | 'trait' | 'topic';
  source: 'youtube' | 'spotify' | 'notion' | 'gmail' | 'chatgpt' | 'assessment' | 'conversation';
  weight: number;
  x?: number;
  y?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  strength: number;
}

interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// Helper to extract topics from memory content
function extractTopicsFromContent(content: string, source: string): string[] {
  const topics: string[] = [];

  // Extract topics from patterns like "Topics of interest: X, Y, Z"
  const topicsMatch = content.match(/Topics of interest:\s*([^.]+)/i);
  if (topicsMatch) {
    topics.push(...topicsMatch[1].split(',').map(t => t.trim()).filter(Boolean));
  }

  // Extract categories
  const categoriesMatch = content.match(/Categories:\s*([^.]+)/i);
  if (categoriesMatch) {
    topics.push(...categoriesMatch[1].split(',').map(t => t.trim()).filter(Boolean));
  }

  // Extract traits from assessment
  const traitsMatch = content.match(/Top traits:\s*([^.]+)/i);
  if (traitsMatch) {
    const traits = traitsMatch[1].split(',').map(t => {
      // Remove percentage if present
      return t.replace(/:\s*\d+%?/g, '').trim();
    }).filter(Boolean);
    topics.push(...traits);
  }

  // Extract career matches
  const careersMatch = content.match(/Top career matches:\s*([^.]+)/i);
  if (careersMatch) {
    const careers = careersMatch[1].split(',').map(c => {
      // Remove percentage if present
      return c.replace(/\(\d+%?\s*match\)/gi, '').trim();
    }).filter(Boolean);
    topics.push(...careers);
  }

  return [...new Set(topics)];
}

// Helper to determine source from content
function determineSource(content: string): GraphNode['source'] {
  const lowered = content.toLowerCase();
  if (lowered.includes('youtube')) return 'youtube';
  if (lowered.includes('spotify')) return 'spotify';
  if (lowered.includes('notion')) return 'notion';
  if (lowered.includes('gmail')) return 'gmail';
  if (lowered.includes('chatgpt')) return 'chatgpt';
  if (lowered.includes('assessment')) return 'assessment';
  return 'conversation';
}

// Helper to determine node type
function determineNodeType(topic: string, content: string): GraphNode['type'] {
  const lowered = topic.toLowerCase();
  const contentLower = content.toLowerCase();

  // Career titles
  if (lowered.includes('engineer') || lowered.includes('designer') ||
      lowered.includes('manager') || lowered.includes('analyst') ||
      lowered.includes('consultant') || lowered.includes('developer')) {
    return 'career';
  }

  // Skills
  if (lowered.includes('programming') || lowered.includes('design') ||
      lowered.includes('analysis') || lowered.includes('communication') ||
      lowered.includes('leadership') || lowered.includes('research')) {
    return 'skill';
  }

  // Traits (from assessment)
  if (contentLower.includes('trait') ||
      ['creative', 'analytical', 'empathetic', 'visionary', 'communicative'].some(t => lowered.includes(t))) {
    return 'trait';
  }

  // Default to interest/topic
  return 'interest';
}

// Simple hash function for generating consistent but pseudo-random positions
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Fetch user profile and memories
    const [profileData, memories] = await Promise.all([
      getUserProfileWithContext(userId),
      searchUserMemories(userId, 'interests topics skills career', 50),
    ]);

    const nodesMap = new Map<string, GraphNode>();
    const edges: GraphEdge[] = [];

    // Process profile static facts
    profileData.profile.static.forEach((fact) => {
      const topics = extractTopicsFromContent(fact, 'profile');
      const source = determineSource(fact);

      topics.forEach((topic) => {
        const id = topic.toLowerCase().replace(/[^a-z0-9]/g, '-');
        if (!nodesMap.has(id)) {
          const hash = hashString(topic);
          nodesMap.set(id, {
            id,
            label: topic,
            type: determineNodeType(topic, fact),
            source,
            weight: 1,
            x: (hash % 400) - 200,
            y: ((hash >> 8) % 400) - 200,
          });
        } else {
          const node = nodesMap.get(id)!;
          node.weight += 1;
        }
      });

      // Create edges between topics that appear together
      for (let i = 0; i < topics.length; i++) {
        for (let j = i + 1; j < topics.length; j++) {
          const sourceId = topics[i].toLowerCase().replace(/[^a-z0-9]/g, '-');
          const targetId = topics[j].toLowerCase().replace(/[^a-z0-9]/g, '-');
          edges.push({ source: sourceId, target: targetId, strength: 0.5 });
        }
      }
    });

    // Process memories
    if (memories.results) {
      memories.results.forEach((memory: any) => {
        const content = memory.content || memory.memory || '';
        const topics = extractTopicsFromContent(content, 'memory');
        const source = determineSource(content);

        topics.forEach((topic) => {
          const id = topic.toLowerCase().replace(/[^a-z0-9]/g, '-');
          if (!nodesMap.has(id)) {
            const hash = hashString(topic);
            nodesMap.set(id, {
              id,
              label: topic,
              type: determineNodeType(topic, content),
              source,
              weight: 1,
              x: (hash % 400) - 200,
              y: ((hash >> 8) % 400) - 200,
            });
          } else {
            const node = nodesMap.get(id)!;
            node.weight += 1;
          }
        });

        // Create edges between topics in the same memory
        for (let i = 0; i < topics.length; i++) {
          for (let j = i + 1; j < topics.length; j++) {
            const sourceId = topics[i].toLowerCase().replace(/[^a-z0-9]/g, '-');
            const targetId = topics[j].toLowerCase().replace(/[^a-z0-9]/g, '-');
            edges.push({ source: sourceId, target: targetId, strength: 0.3 });
          }
        }
      });
    }

    // Process profile dynamic facts
    profileData.profile.dynamic.forEach((fact) => {
      const topics = extractTopicsFromContent(fact, 'dynamic');
      const source = determineSource(fact);

      topics.forEach((topic) => {
        const id = topic.toLowerCase().replace(/[^a-z0-9]/g, '-');
        if (!nodesMap.has(id)) {
          const hash = hashString(topic);
          nodesMap.set(id, {
            id,
            label: topic,
            type: determineNodeType(topic, fact),
            source,
            weight: 1,
            x: (hash % 400) - 200,
            y: ((hash >> 8) % 400) - 200,
          });
        } else {
          const node = nodesMap.get(id)!;
          node.weight += 0.5; // Dynamic facts have lower weight
        }
      });
    });

    // Deduplicate and aggregate edges
    const edgeMap = new Map<string, GraphEdge>();
    edges.forEach((edge) => {
      // Only add edge if both nodes exist
      if (nodesMap.has(edge.source) && nodesMap.has(edge.target)) {
        const key = [edge.source, edge.target].sort().join('-');
        if (edgeMap.has(key)) {
          edgeMap.get(key)!.strength += edge.strength;
        } else {
          edgeMap.set(key, { ...edge });
        }
      }
    });

    // Normalize edge strengths
    const maxStrength = Math.max(...Array.from(edgeMap.values()).map(e => e.strength), 1);
    edgeMap.forEach((edge) => {
      edge.strength = Math.min(edge.strength / maxStrength, 1);
    });

    const nodes = Array.from(nodesMap.values());
    const finalEdges = Array.from(edgeMap.values());

    // If no data, return mock data for demo purposes
    if (nodes.length === 0) {
      const mockNodes: GraphNode[] = [
        { id: 'tech', label: 'Technology', type: 'interest', source: 'assessment', weight: 3, x: 0, y: 0 },
        { id: 'design', label: 'Design', type: 'skill', source: 'assessment', weight: 2, x: 100, y: 50 },
        { id: 'creative', label: 'Creative', type: 'trait', source: 'assessment', weight: 2, x: -100, y: 50 },
        { id: 'product-designer', label: 'Product Designer', type: 'career', source: 'assessment', weight: 1, x: 50, y: -100 },
      ];

      const mockEdges: GraphEdge[] = [
        { source: 'tech', target: 'design', strength: 0.8 },
        { source: 'design', target: 'creative', strength: 0.6 },
        { source: 'creative', target: 'product-designer', strength: 0.7 },
        { source: 'design', target: 'product-designer', strength: 0.9 },
      ];

      return NextResponse.json({
        nodes: mockNodes,
        edges: mockEdges,
        totalNodes: mockNodes.length,
        totalEdges: mockEdges.length,
        sources: ['assessment'],
      });
    }

    // Get unique sources
    const sources = [...new Set(nodes.map(n => n.source))];

    return NextResponse.json({
      nodes,
      edges: finalEdges,
      totalNodes: nodes.length,
      totalEdges: finalEdges.length,
      sources,
    });
  } catch (error) {
    console.error('Error generating graph:', error);
    return NextResponse.json(
      { error: 'Failed to generate memory graph' },
      { status: 500 }
    );
  }
}
