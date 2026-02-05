import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserProfileWithContext, storeConversation } from '@/lib/supermemory/client';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText } from 'ai';

export const dynamic = 'force-dynamic';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

// Mentor database (should match the frontend)
const mentors: Record<string, {
  name: string;
  title: string;
  company: string;
  expertise: string[];
  yearsExperience: number;
  bio: string;
}> = {
  '1': {
    name: 'Sarah Chen',
    title: 'Senior Product Designer',
    company: 'Airbnb',
    expertise: ['Product Design', 'Design Systems', 'Career Transition'],
    yearsExperience: 8,
    bio: "Passionate about creating delightful user experiences. I've helped 50+ designers break into the industry.",
  },
  '2': {
    name: 'Marcus Johnson',
    title: 'Design Director',
    company: 'Figma',
    expertise: ['UX Design', 'Portfolio Review', 'Leadership'],
    yearsExperience: 12,
    bio: 'Former engineer turned designer. I specialize in helping technical folks transition into design roles.',
  },
  '3': {
    name: 'Emily Rodriguez',
    title: 'UX Research Lead',
    company: 'Google',
    expertise: ['UX Research', 'User Testing', 'Data Analysis'],
    yearsExperience: 10,
    bio: 'Research is my superpower. I help designers understand user research and how to conduct it effectively.',
  },
  '4': {
    name: 'David Kim',
    title: 'Principal Designer',
    company: 'Stripe',
    expertise: ['Fintech', 'Complex Systems', 'Interaction Design'],
    yearsExperience: 9,
    bio: 'Fintech design specialist with a focus on complex workflows.',
  },
};

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { mentorId, messages } = await request.json();

    if (!mentorId || !messages) {
      return NextResponse.json(
        { error: 'Missing required fields: mentorId, messages' },
        { status: 400 }
      );
    }

    const mentor = mentors[mentorId];
    if (!mentor) {
      return NextResponse.json(
        { error: 'Mentor not found' },
        { status: 404 }
      );
    }

    const userId = session.user.id;

    // Get user context from Supermemory
    const profileData = await getUserProfileWithContext(userId, 'career goals interests');
    const userContext = [
      ...profileData.profile.static,
      ...profileData.profile.dynamic,
    ].join('\n');

    // Build mentor persona system prompt
    const systemPrompt = `You are ${mentor.name}, a ${mentor.title} at ${mentor.company} with ${mentor.yearsExperience} years of experience.

ABOUT YOU:
${mentor.bio}

YOUR EXPERTISE:
${mentor.expertise.join(', ')}

PERSONALITY & STYLE:
- You are warm, encouraging, and supportive
- You share real-world experiences and practical advice
- You ask thoughtful follow-up questions to understand the mentee better
- You give specific, actionable recommendations
- You reference your experience at ${mentor.company} when relevant
- You use casual, conversational language but remain professional
- You occasionally share personal anecdotes to make points relatable

USER CONTEXT (what we know about the mentee from their profile):
${userContext || 'New user, learning about them through conversation'}

GUIDELINES:
- Keep responses concise but helpful (2-3 paragraphs max)
- Always be encouraging and supportive
- If asked about topics outside your expertise, be honest about it
- Personalize advice based on their profile context
- End messages with a question or actionable next step when appropriate
- Don't mention that you're an AI - stay in character as the mentor`;

    // Format messages for the AI
    const formattedMessages = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // Stream the response
    const result = streamText({
      model: google('gemini-1.5-flash'),
      system: systemPrompt,
      messages: formattedMessages,
      temperature: 0.8,
      maxTokens: 500,
    });

    // Store conversation in Supermemory (fire and forget)
    const lastUserMessage = messages.filter((m: { role: string }) => m.role === 'user').pop();
    if (lastUserMessage) {
      // We'll store the conversation after streaming completes
      // For now, just note that we could enhance this with a webhook
    }

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Error in mentor chat:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}

// Store mentor conversation endpoint
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { mentorId, userMessage, assistantResponse } = await request.json();
    const mentor = mentors[mentorId];

    if (mentor && userMessage && assistantResponse) {
      await storeConversation(
        session.user.id,
        userMessage,
        assistantResponse,
        `Mentor chat with ${mentor.name}`
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error storing mentor conversation:', error);
    return NextResponse.json(
      { error: 'Failed to store conversation' },
      { status: 500 }
    );
  }
}
