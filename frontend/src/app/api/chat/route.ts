import { streamText } from 'ai';
import { google } from '@ai-sdk/google';
import { supermemoryTools } from '@supermemory/tools/ai-sdk';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getUserProfileWithContext,
  buildAIContext,
  storeConversation,
} from '@/lib/supermemory/client';

// Force dynamic rendering since we use session/headers
export const dynamic = 'force-dynamic';

const SYSTEM_PROMPT = `You are PathOS, an AI career guidance assistant. Your role is to help users discover and pursue their ideal career paths.

You have access to the user's profile built from their behavioral data, assessment results, and previous conversations. Use this context to provide personalized, actionable career advice.

Guidelines:
- Be encouraging but realistic about career paths
- Provide specific, actionable recommendations (courses, skills, projects)
- Reference the user's interests and strengths when making suggestions
- Ask clarifying questions when needed
- Remember previous conversations and build on them
- Suggest relevant simulations or mentors when appropriate

Available tools:
- searchMemories: Search the user's stored memories and data for relevant context
- addMemory: Store important information about the user for future reference`;

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = session.user.id;
    const { messages } = await req.json();
    const lastUserMessage = messages.filter((m: any) => m.role === 'user').pop()?.content || '';

    // Get user profile and relevant context (Option A: combined call)
    let userContext = '';
    try {
      const profileData = await getUserProfileWithContext(userId, lastUserMessage);
      userContext = buildAIContext(profileData);
    } catch (error) {
      console.error('Failed to get user profile:', error);
      // Continue without profile data if it fails
    }

    // Build the full system prompt with user context
    const systemPrompt = `${SYSTEM_PROMPT}

## User Context
${userContext || 'No previous data available for this user yet. This is a new user - gather information about their interests and goals.'}`;

    // Stream response with Supermemory tools
    const result = streamText({
      model: google('gemini-2.0-flash'),
      system: systemPrompt,
      messages,
      // @ts-expect-error - supermemory tools type compatibility issue with ai sdk
      tools: supermemoryTools(process.env.SUPERMEMORY_API_KEY!, {
        containerTags: [userId],
      }),
      maxSteps: 5, // Allow multiple tool calls
      onFinish: async ({ text }) => {
        // Store the conversation after completion (non-blocking)
        if (text) {
          try {
            await storeConversation(userId, lastUserMessage, text, 'career guidance');
          } catch (error) {
            console.error('Failed to store conversation:', error);
          }
        }
      },
    });

    return result.toDataStreamResponse();

  } catch (error) {
    console.error('Chat API error:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
