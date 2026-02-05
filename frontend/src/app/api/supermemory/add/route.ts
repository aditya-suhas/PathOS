import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Force dynamic rendering since we use session/headers
export const dynamic = 'force-dynamic';
import {
  addUserMemory,
  storeIntegrationData,
  storeAssessmentResults,
  storeRoadmapProgress,
  CareerMemory,
} from '@/lib/supermemory/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await req.json();
    const { action, data } = body;

    switch (action) {
      case 'memory':
        // Generic memory addition
        await addUserMemory(userId, data as CareerMemory);
        break;

      case 'integration':
        // Store data from connected services (YouTube, Spotify, etc.)
        await storeIntegrationData(userId, data.service, {
          categories: data.categories,
          topics: data.topics,
          patterns: data.patterns,
          summary: data.summary,
        });
        break;

      case 'assessment':
        // Store assessment results with full behavioral data
        await storeAssessmentResults(userId, {
          traits: data.traits,
          traitScores: data.traitScores,
          careerMatches: data.careerMatches,
          storyResponses: data.storyResponses,
          microtaskResults: data.microtaskResults,
          completedAt: data.completedAt,
          totalStoryResponses: data.totalStoryResponses,
          totalMicrotasks: data.totalMicrotasks,
        });
        break;

      case 'roadmap':
        // Store roadmap progress
        await storeRoadmapProgress(userId, {
          title: data.title,
          phase: data.phase,
          status: data.status,
          careerPath: data.careerPath,
        });
        break;

      default:
        return Response.json({ error: 'Invalid action' }, { status: 400 });
    }

    return Response.json({ success: true });

  } catch (error) {
    console.error('Supermemory add error:', error);
    return Response.json(
      { error: 'Failed to store memory' },
      { status: 500 }
    );
  }
}
