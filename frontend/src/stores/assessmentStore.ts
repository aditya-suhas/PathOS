import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface StoryResponse {
  sceneId: string;
  choiceId: string;
  choiceText: string;
  traits: string[];
  timestamp: number;
  timeToDecide: number; // milliseconds spent on this choice
}

interface BehavioralSignal {
  type: string;
  action: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface MicrotaskResult {
  type: string;
  result: any;
  behavioralSignals: BehavioralSignal[];
  timestamp: number;
  duration: number; // total time spent
}

interface AssessmentResults {
  traitScores: Record<string, number>;
  topTraits: { trait: string; score: number; description: string }[];
  careerMatches: {
    title: string;
    matchPercentage: number;
    description: string;
    traits: string[];
    category: string;
  }[];
}

interface AssessmentState {
  responses: StoryResponse[];
  microtaskResults: MicrotaskResult[];
  results: AssessmentResults | null;
  isComplete: boolean;
  isStoringResults: boolean;
  storageError: string | null;
  storageSuccess: boolean;
  addResponse: (response: StoryResponse) => void;
  addMicrotaskResult: (result: MicrotaskResult) => void;
  calculateResults: () => Promise<void>;
  reset: () => void;
}

const traitDescriptions: Record<string, string> = {
  creative: 'You have a natural ability to think outside the box and generate innovative ideas.',
  analytical: 'You excel at breaking down complex problems and finding logical solutions.',
  leadership: 'You naturally take charge and inspire others to achieve shared goals.',
  empathetic: 'You deeply understand others\' emotions and perspectives.',
  visionary: 'You can see the big picture and imagine future possibilities.',
  'detail-oriented': 'You notice the small things that others miss.',
  communicative: 'You express ideas clearly and listen actively.',
  'problem-solver': 'You enjoy tackling challenges and finding solutions.',
  collaborative: 'You work well with others and value teamwork.',
  independent: 'You thrive when working autonomously on your own terms.',
};

const careerDatabase = [
  // Tech/Engineering
  {
    title: 'AI/ML Engineer',
    requiredTraits: ['analytical', 'problem-solver', 'curious'],
    description: 'Build intelligent systems that learn and adapt using machine learning.',
    category: 'tech',
  },
  {
    title: 'Software Engineer',
    requiredTraits: ['analytical', 'problem-solver', 'detail-oriented'],
    description: 'Build and maintain software systems and applications.',
    category: 'tech',
  },
  {
    title: 'DevOps Engineer',
    requiredTraits: ['analytical', 'detail-oriented', 'systematic'],
    description: 'Automate and optimize software deployment and infrastructure.',
    category: 'tech',
  },
  {
    title: 'Cybersecurity Analyst',
    requiredTraits: ['analytical', 'independent', 'detail-oriented'],
    description: 'Protect systems and data from security threats.',
    category: 'tech',
  },

  // Business/Strategy
  {
    title: 'Strategy Consultant',
    requiredTraits: ['analytical', 'communicative', 'visionary'],
    description: 'Advise organizations on business strategy and transformation.',
    category: 'business',
  },
  {
    title: 'Product Manager',
    requiredTraits: ['leadership', 'communicative', 'visionary'],
    description: 'Lead product strategy and coordinate cross-functional teams.',
    category: 'business',
  },
  {
    title: 'Management Consultant',
    requiredTraits: ['analytical', 'communicative', 'problem-solver'],
    description: 'Advise organizations on operations and efficiency.',
    category: 'business',
  },
  {
    title: 'Business Analyst',
    requiredTraits: ['analytical', 'communicative', 'detail-oriented'],
    description: 'Bridge business needs with technical solutions.',
    category: 'business',
  },

  // Creative
  {
    title: 'Product Designer',
    requiredTraits: ['creative', 'empathetic', 'problem-solver'],
    description: 'Design user experiences that delight and solve problems.',
    category: 'creative',
  },
  {
    title: 'UX Researcher',
    requiredTraits: ['empathetic', 'analytical', 'communicative'],
    description: 'Understand user needs through research and testing.',
    category: 'creative',
  },
  {
    title: 'Content Strategist',
    requiredTraits: ['creative', 'communicative', 'visionary'],
    description: 'Develop content strategies that engage and inform audiences.',
    category: 'creative',
  },
  {
    title: 'Brand Designer',
    requiredTraits: ['creative', 'visionary', 'independent'],
    description: 'Create visual identities that define and differentiate brands.',
    category: 'creative',
  },

  // Science/Research
  {
    title: 'Data Scientist',
    requiredTraits: ['analytical', 'curious', 'problem-solver'],
    description: 'Extract insights from data to drive business decisions.',
    category: 'science',
  },
  {
    title: 'Research Scientist',
    requiredTraits: ['analytical', 'curious', 'independent'],
    description: 'Conduct research to advance knowledge in your field.',
    category: 'science',
  },
  {
    title: 'Quantitative Analyst',
    requiredTraits: ['analytical', 'detail-oriented', 'problem-solver'],
    description: 'Apply mathematical models to financial and risk analysis.',
    category: 'science',
  },

  // People/Leadership
  {
    title: 'HR Manager',
    requiredTraits: ['empathetic', 'leadership', 'communicative'],
    description: 'Lead people operations and foster positive workplace culture.',
    category: 'people',
  },
  {
    title: 'Executive Coach',
    requiredTraits: ['empathetic', 'communicative', 'visionary'],
    description: 'Guide leaders to achieve their professional goals.',
    category: 'people',
  },
  {
    title: 'Talent Acquisition Lead',
    requiredTraits: ['empathetic', 'communicative', 'collaborative'],
    description: 'Attract and hire top talent for organizations.',
    category: 'people',
  },
  {
    title: 'Learning & Development Manager',
    requiredTraits: ['empathetic', 'creative', 'leadership'],
    description: 'Design training programs that develop employee skills.',
    category: 'people',
  },
];

// Helper function for exponential backoff retry
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const storeWithRetry = async (data: any, maxAttempts = 3): Promise<boolean> => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch('/api/supermemory/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        return true;
      }

      // If server error, retry; if client error, don't
      if (response.status >= 500 && attempt < maxAttempts) {
        await delay(1000 * Math.pow(2, attempt - 1)); // Exponential backoff: 1s, 2s, 4s
        continue;
      }

      return false;
    } catch (err) {
      if (attempt < maxAttempts) {
        await delay(1000 * Math.pow(2, attempt - 1));
        continue;
      }
      return false;
    }
  }
  return false;
};

export const useAssessmentStore = create<AssessmentState>()(
  persist(
    (set, get) => ({
      responses: [],
      microtaskResults: [],
      results: null,
      isComplete: false,
      isStoringResults: false,
      storageError: null,
      storageSuccess: false,

      addResponse: (response) =>
        set((state) => ({
          responses: [...state.responses, response],
        })),

      addMicrotaskResult: (result) =>
        set((state) => ({
          microtaskResults: [...state.microtaskResults, result],
        })),

      calculateResults: async () => {
        const { responses, microtaskResults } = get();

        set({ isStoringResults: true, storageError: null, storageSuccess: false });

        // Count trait occurrences from story responses
        const traitCounts: Record<string, number> = {};
        responses.forEach((response) => {
          response.traits.forEach((trait) => {
            const normalizedTrait = trait.toLowerCase().replace(/-/g, ' ');
            traitCounts[normalizedTrait] = (traitCounts[normalizedTrait] || 0) + 1;
          });
        });

        // Adjust based on microtask performance with more nuanced scoring
        microtaskResults.forEach((result) => {
          switch (result.type) {
            case 'logic-puzzle':
              if (result.result.correctCount >= 3) {
                traitCounts['analytical'] = (traitCounts['analytical'] || 0) + 2;
              }
              if (result.result.correctCount === 4) {
                traitCounts['problem-solver'] = (traitCounts['problem-solver'] || 0) + 1;
              }
              break;
            case 'creative-canvas':
              // New microtask - tracks visual organization and creativity
              if (result.result.elementsUsed >= 5) {
                traitCounts['creative'] = (traitCounts['creative'] || 0) + 2;
              }
              if (result.result.layoutStructured) {
                traitCounts['detail-oriented'] = (traitCounts['detail-oriented'] || 0) + 1;
              }
              if (result.result.collaborationElements > 2) {
                traitCounts['collaborative'] = (traitCounts['collaborative'] || 0) + 1;
              }
              if (result.result.independenceElements > 2) {
                traitCounts['independent'] = (traitCounts['independent'] || 0) + 1;
              }
              break;
            case 'code-flow':
              // New microtask - tracks logical thinking
              if (result.result.solutionEfficiency >= 70) {
                traitCounts['analytical'] = (traitCounts['analytical'] || 0) + 2;
              }
              if (result.result.revisionsCount <= 2) {
                traitCounts['visionary'] = (traitCounts['visionary'] || 0) + 1; // Plans ahead
              }
              if (result.result.revisionsCount > 4) {
                traitCounts['curious'] = (traitCounts['curious'] || 0) + 1; // Explores options
              }
              break;
            case 'headline-writer':
              if (result.result.averageLength >= 30) {
                traitCounts['creative'] = (traitCounts['creative'] || 0) + 2;
              }
              if (result.result.headlines?.length === 3) {
                traitCounts['communicative'] = (traitCounts['communicative'] || 0) + 1;
              }
              break;
            // Legacy support for old microtasks
            case 'pattern-spotter':
              if (result.result.accuracy >= 70) {
                traitCounts['detail-oriented'] = (traitCounts['detail-oriented'] || 0) + 2;
              }
              break;
            case 'priority-organizer':
              traitCounts['detail-oriented'] = (traitCounts['detail-oriented'] || 0) + 1;
              break;
          }
        });

        // Normalize to percentages
        const maxCount = Math.max(...Object.values(traitCounts), 1);
        const traitScores: Record<string, number> = {};
        Object.entries(traitCounts).forEach(([trait, count]) => {
          traitScores[trait] = Math.round((count / maxCount) * 100);
        });

        // Get top traits
        const sortedTraits = Object.entries(traitScores)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5);

        const topTraits = sortedTraits.map(([trait, score]) => ({
          trait: trait.charAt(0).toUpperCase() + trait.slice(1),
          score,
          description: traitDescriptions[trait] || `You demonstrate strong ${trait} tendencies.`,
        }));

        // Calculate career matches with category diversity enforcement
        const allMatches = careerDatabase.map((career) => {
          const matchScore = career.requiredTraits.reduce((sum, trait) => {
            return sum + (traitScores[trait] || 0);
          }, 0);
          const maxPossible = career.requiredTraits.length * 100;
          const matchPercentage = Math.round((matchScore / maxPossible) * 100);

          return {
            title: career.title,
            matchPercentage: Math.min(matchPercentage + 20, 95),
            description: career.description,
            traits: career.requiredTraits.map(
              (t) => t.charAt(0).toUpperCase() + t.slice(1)
            ),
            category: career.category,
          };
        });

        // Enforce diversity: try to include at least one from each major category
        const sortedMatches = allMatches.sort((a, b) => b.matchPercentage - a.matchPercentage);
        const categories = ['tech', 'business', 'creative', 'science', 'people'];
        const diverseMatches: typeof sortedMatches = [];
        const usedCategories = new Set<string>();

        // First pass: get top match from each category (up to 5)
        for (const category of categories) {
          const topInCategory = sortedMatches.find(
            (m) => m.category === category && !diverseMatches.includes(m)
          );
          if (topInCategory && topInCategory.matchPercentage >= 40) {
            diverseMatches.push(topInCategory);
            usedCategories.add(category);
          }
        }

        // Fill remaining slots with highest matches
        const remaining = sortedMatches.filter((m) => !diverseMatches.includes(m));
        while (diverseMatches.length < 5 && remaining.length > 0) {
          diverseMatches.push(remaining.shift()!);
        }

        // Sort final list by match percentage and take top 5
        const careerMatches = diverseMatches
          .sort((a, b) => b.matchPercentage - a.matchPercentage)
          .slice(0, 5);

        const finalResults = {
          traitScores,
          topTraits,
          careerMatches,
        };

        // Store assessment results in Supermemory with retry logic
        const fullAssessmentData = {
          action: 'assessment',
          data: {
            // Full trait scores (not just top 5)
            traitScores,
            // Top traits with descriptions
            traits: topTraits.map((t) => ({ trait: t.trait, score: t.score })),
            // Career matches with categories
            careerMatches: careerMatches.map((c) => ({
              title: c.title,
              matchPercentage: c.matchPercentage,
              category: c.category,
            })),
            // Full story responses with behavioral data
            storyResponses: responses.map((r) => ({
              sceneId: r.sceneId,
              choiceId: r.choiceId,
              choiceText: r.choiceText,
              traits: r.traits,
              timeToDecide: r.timeToDecide,
              timestamp: r.timestamp,
            })),
            // Full microtask results with behavioral signals
            microtaskResults: microtaskResults.map((m) => ({
              type: m.type,
              result: m.result,
              behavioralSignals: m.behavioralSignals,
              duration: m.duration,
              timestamp: m.timestamp,
            })),
            // Metadata
            completedAt: Date.now(),
            totalStoryResponses: responses.length,
            totalMicrotasks: microtaskResults.length,
          },
        };

        const storageSucceeded = await storeWithRetry(fullAssessmentData);

        if (storageSucceeded) {
          set({
            results: finalResults,
            isComplete: true,
            isStoringResults: false,
            storageSuccess: true,
            storageError: null,
          });
        } else {
          // Still show results but indicate storage failed
          set({
            results: finalResults,
            isComplete: true,
            isStoringResults: false,
            storageSuccess: false,
            storageError: 'Failed to save your assessment. Your results are shown but may not sync across devices.',
          });
        }
      },

      reset: () =>
        set({
          responses: [],
          microtaskResults: [],
          results: null,
          isComplete: false,
          isStoringResults: false,
          storageError: null,
          storageSuccess: false,
        }),
    }),
    {
      name: 'assessment-storage',
    }
  )
);
