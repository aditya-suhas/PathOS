'use client';

import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export interface CareerImpact {
  career: string;
  changePercent: number;
  reason: string;
}

export interface DataImpact {
  service: string;
  newInterests: string[];
  careerImpacts: CareerImpact[];
  roadmapSuggestions: string[];
  summary: string;
  totalNewTopics: number;
  timestamp: string;
}

interface UseDataImpactReturn {
  connectWithImpact: (
    service: string,
    integrationData: {
      categories?: string[];
      topics?: string[];
      patterns?: Record<string, unknown>;
      summary?: string;
    }
  ) => Promise<DataImpact | null>;
  isAnalyzing: boolean;
  impact: DataImpact | null;
  error: string | null;
  dismissImpact: () => void;
  showImpactModal: boolean;
}

export function useDataImpact(): UseDataImpactReturn {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [impact, setImpact] = useState<DataImpact | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showImpactModal, setShowImpactModal] = useState(false);
  const queryClient = useQueryClient();

  const connectWithImpact = useCallback(
    async (
      service: string,
      integrationData: {
        categories?: string[];
        topics?: string[];
        patterns?: Record<string, unknown>;
        summary?: string;
      }
    ): Promise<DataImpact | null> => {
      setIsAnalyzing(true);
      setError(null);

      try {
        const response = await fetch('/api/supermemory/analyze-impact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ service, integrationData }),
        });

        if (!response.ok) {
          throw new Error('Failed to analyze data impact');
        }

        const data = await response.json();

        const impactResult: DataImpact = {
          service: data.service,
          newInterests: data.impact.newInterests || [],
          careerImpacts: data.impact.careerImpacts || [],
          roadmapSuggestions: data.impact.roadmapSuggestions || [],
          summary: data.impact.summary || '',
          totalNewTopics: data.impact.totalNewTopics || 0,
          timestamp: data.timestamp,
        };

        setImpact(impactResult);
        setShowImpactModal(true);

        // Invalidate related queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['supermemory-profile'] });
        queryClient.invalidateQueries({ queryKey: ['career-recommendations'] });

        return impactResult;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        console.error('Error connecting with impact:', err);
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [queryClient]
  );

  const dismissImpact = useCallback(() => {
    setShowImpactModal(false);
    // Keep the impact data in case user wants to review it
  }, []);

  return {
    connectWithImpact,
    isAnalyzing,
    impact,
    error,
    dismissImpact,
    showImpactModal,
  };
}
