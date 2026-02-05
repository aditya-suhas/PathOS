'use client';

import { useCallback, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Types
interface UserProfile {
  static: string[];
  dynamic: string[];
}

interface CareerRecommendation {
  title: string;
  matchPercentage: number;
  description: string;
  keyTraits: string[];
  nextSteps: string[];
  timelineEstimate: string;
  relatedCareers: string[];
}

interface CareerRecommendationsResponse {
  recommendations: CareerRecommendation[];
  insights: {
    strengths: string[];
    growthAreas: string[];
    interestClusters: string[];
  };
  confidence: number;
  dataSourcesSummary: string;
  needsMoreData?: boolean;
}

interface RoadmapUpdateCheck {
  needsUpdate: boolean;
  reason?: string;
  suggestedChanges?: string[];
  newInterests?: string[];
  confidenceInCurrentPath: number;
}

/**
 * Hook to get user profile from Supermemory
 */
export function useUserProfile(query?: string) {
  return useQuery({
    queryKey: ['supermemory-profile', query],
    queryFn: async () => {
      const params = query ? `?q=${encodeURIComponent(query)}` : '';
      const response = await fetch(`/api/supermemory/profile${params}`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json() as Promise<{
        profile: UserProfile;
        searchResults?: { results: Array<{ memory: string; score: number }> };
      }>;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to get AI-powered career recommendations
 */
export function useCareerRecommendations() {
  return useQuery({
    queryKey: ['career-recommendations'],
    queryFn: async () => {
      const response = await fetch('/api/career/recommendations');
      if (!response.ok) throw new Error('Failed to fetch recommendations');
      return response.json() as Promise<CareerRecommendationsResponse>;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook to check if roadmap needs updating based on new data
 */
export function useRoadmapUpdateCheck(currentCareer: string) {
  return useQuery({
    queryKey: ['roadmap-check', currentCareer],
    queryFn: async () => {
      const response = await fetch(
        `/api/career/roadmap?career=${encodeURIComponent(currentCareer)}`
      );
      if (!response.ok) throw new Error('Failed to check roadmap');
      return response.json() as Promise<RoadmapUpdateCheck>;
    },
    enabled: !!currentCareer,
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook to generate a personalized roadmap
 */
export function useGenerateRoadmap() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      careerTitle,
      currentPhase,
    }: {
      careerTitle: string;
      currentPhase?: number;
    }) => {
      const response = await fetch('/api/career/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ careerTitle, currentPhase }),
      });
      if (!response.ok) throw new Error('Failed to generate roadmap');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['career-recommendations'] });
    },
  });
}

/**
 * Hook to add memories to Supermemory
 */
export function useAddMemory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      action: 'memory' | 'integration' | 'assessment' | 'roadmap';
      data: Record<string, unknown>;
    }) => {
      const response = await fetch('/api/supermemory/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add memory');
      return response.json();
    },
    onSuccess: () => {
      // Invalidate profile and recommendations after adding new data
      queryClient.invalidateQueries({ queryKey: ['supermemory-profile'] });
      queryClient.invalidateQueries({ queryKey: ['career-recommendations'] });
    },
  });
}

/**
 * Hook for AI chat with career guidance
 */
export function useCareerChat() {
  const [messages, setMessages] = useState<
    Array<{ role: 'user' | 'assistant'; content: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    setIsLoading(true);
    setError(null);

    const userMessage = { role: 'user' as const, content };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          // Parse SSE data
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('0:')) {
              // Text content
              const text = line.slice(2).replace(/^"|"$/g, '');
              assistantContent += text;
              setMessages((prev) => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = {
                  role: 'assistant',
                  content: assistantContent,
                };
                return newMessages;
              });
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      // Remove the optimistically added user message on error
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
}

/**
 * Hook to store integration data (YouTube, Spotify, etc.)
 */
export function useStoreIntegrationData() {
  const addMemory = useAddMemory();

  return useCallback(
    async (
      service: string,
      data: {
        categories?: string[];
        topics?: string[];
        patterns?: Record<string, unknown>;
        summary?: string;
      }
    ) => {
      return addMemory.mutateAsync({
        action: 'integration',
        data: {
          service,
          ...data,
        },
      });
    },
    [addMemory]
  );
}

/**
 * Hook to store assessment results
 */
export function useStoreAssessmentResults() {
  const addMemory = useAddMemory();

  return useCallback(
    async (results: {
      traits: Array<{ trait: string; score: number }>;
      careerMatches: Array<{ title: string; matchPercentage: number }>;
      responses?: Record<string, unknown>;
    }) => {
      return addMemory.mutateAsync({
        action: 'assessment',
        data: results,
      });
    },
    [addMemory]
  );
}

/**
 * Hook to store roadmap progress
 */
export function useStoreRoadmapProgress() {
  const addMemory = useAddMemory();

  return useCallback(
    async (milestone: {
      title: string;
      phase: number;
      status: 'completed' | 'in_progress' | 'started';
      careerPath: string;
    }) => {
      return addMemory.mutateAsync({
        action: 'roadmap',
        data: milestone,
      });
    },
    [addMemory]
  );
}
