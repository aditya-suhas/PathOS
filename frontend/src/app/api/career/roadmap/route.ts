import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserProfileWithContext, buildAIContext } from '@/lib/supermemory/client';

// Force dynamic rendering since we use session/headers
export const dynamic = 'force-dynamic';

// Schema for roadmap generation
const RoadmapSchema = z.object({
  careerPath: z.string().describe('Target career title'),
  phases: z.array(z.object({
    id: z.number(),
    title: z.string(),
    description: z.string(),
    estimatedDuration: z.string(),
    milestones: z.array(z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      type: z.enum(['course', 'project', 'certification', 'networking']),
      resources: z.array(z.object({
        title: z.string(),
        type: z.string(),
        url: z.string().optional(),
        duration: z.string().optional(),
      })),
      tinyEvents: z.array(z.object({
        title: z.string(),
        type: z.enum(['conference', 'cold_call', 'project_idea', 'networking', 'workshop']),
        description: z.string(),
        priority: z.enum(['high', 'medium', 'low']),
      })),
    })),
  })).min(3).max(5),
  personalizationNotes: z.string().describe('How this roadmap was personalized based on user data'),
  recommendedMentorTraits: z.array(z.string()).describe('Traits to look for in mentors'),
  estimatedTimeToGoal: z.string(),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { careerTitle, currentPhase } = await req.json();

    if (!careerTitle) {
      return Response.json({ error: 'Career title is required' }, { status: 400 });
    }

    // Get user context for personalization
    const profileData = await getUserProfileWithContext(
      userId,
      `${careerTitle} skills learning progress goals background`
    );

    const userContext = buildAIContext(profileData);

    // Generate personalized roadmap
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: RoadmapSchema,
      prompt: `Generate a personalized career roadmap for someone pursuing a career as a ${careerTitle}.

## User Profile
${userContext || 'New user - create a general roadmap that can be personalized later.'}

## Current Progress
${currentPhase ? `User is currently in Phase ${currentPhase}` : 'User is starting fresh'}

## Requirements
1. Create 4-5 phases from Foundation to Launch
2. Each phase should have 2-4 milestones
3. Each milestone should have:
   - Specific resources (courses, books, tools) with real URLs when possible
   - 2-4 "tiny events" (conferences, cold calls, project ideas, networking, workshops)
4. Personalize based on the user's:
   - Existing skills and background
   - Learning style preferences (if known)
   - Available time and pace
   - Geographic location (for events)
   - Specific interests within the field

5. Include actionable "tiny events" like:
   - Specific conferences to attend (with approximate dates if applicable)
   - People to cold call or reach out to (job titles, not specific names)
   - Project ideas that build portfolio
   - Networking events and communities
   - Workshops and bootcamps

6. Prioritize events based on impact

Make the roadmap specific, actionable, and tailored to this user's profile.`,
    });

    return Response.json(object);

  } catch (error) {
    console.error('Roadmap generation error:', error);
    return Response.json(
      { error: 'Failed to generate roadmap' },
      { status: 500 }
    );
  }
}

/**
 * GET - Check for roadmap updates based on new Supermemory data
 */
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const url = new URL(req.url);
    const currentCareer = url.searchParams.get('career');

    if (!currentCareer) {
      return Response.json({ error: 'Current career is required' }, { status: 400 });
    }

    // Check for interest shifts or new data that might affect the roadmap
    const profileData = await getUserProfileWithContext(
      userId,
      'recent activities interests changes new data career exploration'
    );

    const userContext = buildAIContext(profileData);

    // Use AI to determine if roadmap needs updating
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: z.object({
        needsUpdate: z.boolean(),
        reason: z.string().optional(),
        suggestedChanges: z.array(z.string()).optional(),
        newInterests: z.array(z.string()).optional(),
        confidenceInCurrentPath: z.number().min(0).max(100),
      }),
      prompt: `Analyze if this user's career roadmap for "${currentCareer}" needs updating based on their recent data.

## User Profile & Recent Activity
${userContext || 'No recent activity data'}

## Analysis Questions
1. Has the user shown interest in different career areas recently?
2. Have they developed new skills that open different paths?
3. Have their interests shifted based on connected service data?
4. Is there any indication they're struggling with or losing interest in the current path?

Respond with whether the roadmap needs updating and why.`,
    });

    return Response.json(object);

  } catch (error) {
    console.error('Roadmap check error:', error);
    return Response.json(
      { error: 'Failed to check roadmap status' },
      { status: 500 }
    );
  }
}
