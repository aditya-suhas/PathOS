import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Mentor {
  id: string;
  name: string;
  title: string;
  company: string;
  location: string;
  avatar: string;
  bio: string;
  yearsExperience: number;
  expertise: string[];
  matchScore: number;
  rating: number;
  reviewCount: number;
  availability: string;
  responseTime: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface MentorConversation {
  mentorId: string;
  messages: ChatMessage[];
  lastMessageAt: number;
}

interface MentorState {
  // Matched mentors
  matchedMentors: Mentor[];
  passedMentors: string[]; // IDs of passed mentors

  // Conversations
  conversations: Record<string, MentorConversation>;

  // Actions
  addMatch: (mentor: Mentor) => void;
  removeMatch: (mentorId: string) => void;
  addPassed: (mentorId: string) => void;

  // Conversation actions
  addMessage: (mentorId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  getConversation: (mentorId: string) => MentorConversation | undefined;
  getLastMessage: (mentorId: string) => ChatMessage | undefined;

  // Getters
  isMatched: (mentorId: string) => boolean;
  isPassed: (mentorId: string) => boolean;
}

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

export const useMentorStore = create<MentorState>()(
  persist(
    (set, get) => ({
      matchedMentors: [],
      passedMentors: [],
      conversations: {},

      addMatch: (mentor) => {
        set((state) => {
          if (state.matchedMentors.some((m) => m.id === mentor.id)) {
            return state;
          }
          return {
            matchedMentors: [...state.matchedMentors, mentor],
          };
        });
      },

      removeMatch: (mentorId) => {
        set((state) => ({
          matchedMentors: state.matchedMentors.filter((m) => m.id !== mentorId),
        }));
      },

      addPassed: (mentorId) => {
        set((state) => {
          if (state.passedMentors.includes(mentorId)) {
            return state;
          }
          return {
            passedMentors: [...state.passedMentors, mentorId],
          };
        });
      },

      addMessage: (mentorId, message) => {
        const newMessage: ChatMessage = {
          ...message,
          id: generateId(),
          timestamp: Date.now(),
        };

        set((state) => {
          const existingConvo = state.conversations[mentorId];
          const updatedConvo: MentorConversation = {
            mentorId,
            messages: [...(existingConvo?.messages || []), newMessage],
            lastMessageAt: Date.now(),
          };

          return {
            conversations: {
              ...state.conversations,
              [mentorId]: updatedConvo,
            },
          };
        });

        return newMessage;
      },

      getConversation: (mentorId) => {
        return get().conversations[mentorId];
      },

      getLastMessage: (mentorId) => {
        const convo = get().conversations[mentorId];
        if (!convo || convo.messages.length === 0) return undefined;
        return convo.messages[convo.messages.length - 1];
      },

      isMatched: (mentorId) => {
        return get().matchedMentors.some((m) => m.id === mentorId);
      },

      isPassed: (mentorId) => {
        return get().passedMentors.includes(mentorId);
      },
    }),
    {
      name: 'mentor-storage',
      partialize: (state) => ({
        matchedMentors: state.matchedMentors,
        passedMentors: state.passedMentors,
        conversations: state.conversations,
      }),
    }
  )
);

// Mentors database (could be moved to a separate data file)
export const mentorsDatabase: Mentor[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    title: 'Senior Product Designer',
    company: 'Airbnb',
    location: 'San Francisco, CA',
    avatar: '/avatars/sarah.jpg',
    bio: "Passionate about creating delightful user experiences. I've helped 50+ designers break into the industry and would love to help you too.",
    yearsExperience: 8,
    expertise: ['Product Design', 'Design Systems', 'Career Transition'],
    matchScore: 95,
    rating: 4.9,
    reviewCount: 47,
    availability: 'Thu 2:00 PM, Sat 10:00 AM',
    responseTime: '< 24 hours',
  },
  {
    id: '2',
    name: 'Marcus Johnson',
    title: 'Design Director',
    company: 'Figma',
    location: 'New York, NY',
    avatar: '/avatars/marcus.jpg',
    bio: 'Former engineer turned designer. I specialize in helping technical folks transition into design roles and build strong portfolios.',
    yearsExperience: 12,
    expertise: ['UX Design', 'Portfolio Review', 'Leadership'],
    matchScore: 88,
    rating: 4.8,
    reviewCount: 62,
    availability: 'Mon 6:00 PM, Wed 6:00 PM',
    responseTime: '< 48 hours',
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    title: 'UX Research Lead',
    company: 'Google',
    location: 'Seattle, WA',
    avatar: '/avatars/emily.jpg',
    bio: 'Research is my superpower. I help designers understand the importance of user research and how to conduct it effectively.',
    yearsExperience: 10,
    expertise: ['UX Research', 'User Testing', 'Data Analysis'],
    matchScore: 85,
    rating: 4.9,
    reviewCount: 38,
    availability: 'Tue 12:00 PM, Fri 3:00 PM',
    responseTime: '< 24 hours',
  },
  {
    id: '4',
    name: 'David Kim',
    title: 'Principal Designer',
    company: 'Stripe',
    location: 'Remote',
    avatar: '/avatars/david.jpg',
    bio: 'Fintech design specialist with a focus on complex workflows. I enjoy breaking down complicated problems into simple solutions.',
    yearsExperience: 9,
    expertise: ['Fintech', 'Complex Systems', 'Interaction Design'],
    matchScore: 82,
    rating: 4.7,
    reviewCount: 29,
    availability: 'Wed 4:00 PM, Sun 11:00 AM',
    responseTime: '< 72 hours',
  },
];
