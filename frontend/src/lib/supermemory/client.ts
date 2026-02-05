import Supermemory from 'supermemory';

// Initialize Supermemory client
export const supermemory = new Supermemory({
  apiKey: process.env.SUPERMEMORY_API_KEY,
});

// Types for PathOS-specific data
export interface UserProfile {
  static: string[];   // Stable facts (preferences, traits, skills)
  dynamic: string[];  // Recent context (current goals, recent activities)
}

export interface ProfileWithSearch {
  profile: UserProfile;
  searchResults?: {
    results: Array<unknown>;
    total: number;
    timing: number;
  };
}

export interface CareerMemory {
  type: 'assessment' | 'integration' | 'exploration' | 'roadmap' | 'conversation' | 'mentor';
  content: string;
  metadata?: Record<string, string | number | boolean | string[]>;
}

/**
 * Get user profile with optional search (Option A - combined call)
 * Use this before making AI recommendations
 */
export async function getUserProfileWithContext(
  userId: string,
  query?: string
): Promise<ProfileWithSearch> {
  const result = await supermemory.profile({
    containerTag: userId,
    ...(query && { q: query }),
  });

  return {
    profile: {
      static: result.profile?.static || [],
      dynamic: result.profile?.dynamic || [],
    },
    searchResults: result.searchResults,
  };
}

/**
 * Add a memory for a user
 * Called after assessments, integrations, conversations, etc.
 */
export async function addUserMemory(
  userId: string,
  memory: CareerMemory
): Promise<{ id: string; status: string }> {
  const content = formatMemoryContent(memory);

  const result = await supermemory.add({
    content,
    containerTag: userId,
    metadata: {
      type: memory.type,
      timestamp: new Date().toISOString(),
      ...memory.metadata,
    },
  });

  return result;
}

/**
 * Search user memories using the search resource
 */
export async function searchUserMemories(
  userId: string,
  query: string,
  limit: number = 10
) {
  return supermemory.search.execute({
    q: query,
    containerTags: [userId],
    limit,
  });
}

/**
 * Format memory content with type context
 */
function formatMemoryContent(memory: CareerMemory): string {
  const prefixes: Record<CareerMemory['type'], string> = {
    assessment: '[Assessment Result]',
    integration: '[Connected Service Data]',
    exploration: '[Career Exploration]',
    roadmap: '[Roadmap Progress]',
    conversation: '[Career Conversation]',
    mentor: '[Mentor Interaction]',
  };

  return `${prefixes[memory.type]} ${memory.content}`;
}

/**
 * Build AI context from profile and search results
 * Use this to construct the system prompt for career recommendations
 */
export function buildAIContext(profileData: ProfileWithSearch): string {
  const sections: string[] = [];

  if (profileData.profile.static.length > 0) {
    sections.push(`## User Profile (Stable Facts)\n${profileData.profile.static.join('\n')}`);
  }

  if (profileData.profile.dynamic.length > 0) {
    sections.push(`## Recent Context\n${profileData.profile.dynamic.join('\n')}`);
  }

  if (profileData.searchResults?.results && profileData.searchResults.results.length > 0) {
    const memories = profileData.searchResults.results
      .slice(0, 10)
      .map((r: any) => `- ${r.memory || r.content || JSON.stringify(r)}`)
      .join('\n');
    sections.push(`## Relevant Memories\n${memories}`);
  }

  return sections.join('\n\n');
}

/**
 * Store integration data (YouTube, Spotify, etc.)
 */
export async function storeIntegrationData(
  userId: string,
  service: string,
  data: {
    categories?: string[];
    topics?: string[];
    patterns?: Record<string, unknown>;
    summary?: string;
  }
): Promise<void> {
  const content = [
    `Data from ${service}:`,
    data.categories?.length ? `Categories: ${data.categories.join(', ')}` : null,
    data.topics?.length ? `Topics of interest: ${data.topics.join(', ')}` : null,
    data.summary || null,
    data.patterns ? `Patterns: ${JSON.stringify(data.patterns)}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  await addUserMemory(userId, {
    type: 'integration',
    content,
    metadata: {
      service,
      ...(data.categories && { categories: data.categories }),
      ...(data.topics && { topics: data.topics }),
    },
  });
}

/**
 * Store assessment results
 */
export async function storeAssessmentResults(
  userId: string,
  results: {
    traits: Array<{ trait: string; score: number }>;
    traitScores?: Record<string, number>;
    careerMatches: Array<{ title: string; matchPercentage: number; category?: string }>;
    storyResponses?: Array<Record<string, unknown>>;
    microtaskResults?: Array<Record<string, unknown>>;
    completedAt?: number;
    totalStoryResponses?: number;
    totalMicrotasks?: number;
    responses?: Record<string, unknown>;
  }
): Promise<void> {
  const traitsSummary = results.traits
    .map((t) => `${t.trait}: ${t.score}%`)
    .join(', ');

  const careersSummary = results.careerMatches
    .slice(0, 5)
    .map((c) => `${c.title} (${c.matchPercentage}% match)`)
    .join(', ');

  const content = [
    `Assessment completed.`,
    `Top traits: ${traitsSummary}`,
    `Top career matches: ${careersSummary}`,
    results.storyResponses ? `Story responses: ${results.totalStoryResponses || results.storyResponses.length}` : null,
    results.microtaskResults ? `Microtasks completed: ${results.totalMicrotasks || results.microtaskResults.length}` : null,
  ].filter(Boolean).join('\n');

  await addUserMemory(userId, {
    type: 'assessment',
    content,
    metadata: {
      topCareer: results.careerMatches[0]?.title || '',
      completedAt: results.completedAt ? new Date(results.completedAt).toISOString() : new Date().toISOString(),
    },
  });
}

/**
 * Store roadmap progress
 */
export async function storeRoadmapProgress(
  userId: string,
  milestone: {
    title: string;
    phase: number;
    status: 'completed' | 'in_progress' | 'started';
    careerPath: string;
  }
): Promise<void> {
  const statusText = {
    completed: 'completed',
    in_progress: 'is working on',
    started: 'started',
  }[milestone.status];

  const content = `User ${statusText} milestone "${milestone.title}" in Phase ${milestone.phase} of their ${milestone.careerPath} roadmap.`;

  await addUserMemory(userId, {
    type: 'roadmap',
    content,
    metadata: {
      milestone: milestone.title,
      phase: milestone.phase,
      careerPath: milestone.careerPath,
    },
  });
}

/**
 * Store conversation for continuity
 */
export async function storeConversation(
  userId: string,
  userMessage: string,
  assistantResponse: string,
  topic?: string
): Promise<void> {
  const content = `User asked: "${userMessage}"\nAssistant replied about ${topic || 'career guidance'}: "${assistantResponse.slice(0, 500)}${assistantResponse.length > 500 ? '...' : ''}"`;

  await addUserMemory(userId, {
    type: 'conversation',
    content,
    metadata: {
      ...(topic && { topic }),
    },
  });
}
