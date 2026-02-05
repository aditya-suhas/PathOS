'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useMentorStore, ChatMessage } from '@/stores/mentorStore';

interface UseMentorChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
}

export function useMentorChat(mentorId: string): UseMentorChatReturn {
  const { getConversation, addMessage } = useMentorStore();
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize with stored messages
  useEffect(() => {
    const convo = getConversation(mentorId);
    if (convo) {
      setLocalMessages(convo.messages);
    }
  }, [mentorId, getConversation]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      setIsLoading(true);
      setError(null);

      // Add user message
      const userMessage: ChatMessage = {
        id: Math.random().toString(36).substring(2, 15),
        role: 'user',
        content,
        timestamp: Date.now(),
      };
      addMessage(mentorId, { role: 'user', content });
      setLocalMessages((prev) => [...prev, userMessage]);

      // Prepare messages for API
      const messagesForApi = [...localMessages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Create abort controller for this request
      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch('/api/mentors/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mentorId,
            messages: messagesForApi,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error('Failed to get response');
        }

        // Handle streaming response
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let assistantContent = '';

        // Add empty assistant message to update
        const assistantMessageId = Math.random().toString(36).substring(2, 15);
        setLocalMessages((prev) => [
          ...prev,
          {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: Date.now(),
          },
        ]);

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            // Parse SSE data format from AI SDK
            const lines = chunk.split('\n');
            for (const line of lines) {
              // AI SDK uses different line prefixes
              if (line.startsWith('0:')) {
                // Text content
                const text = line.slice(2).replace(/^"|"$/g, '');
                assistantContent += text;
                setLocalMessages((prev) => {
                  const newMessages = [...prev];
                  const lastIdx = newMessages.length - 1;
                  if (newMessages[lastIdx]?.role === 'assistant') {
                    newMessages[lastIdx] = {
                      ...newMessages[lastIdx],
                      content: assistantContent,
                    };
                  }
                  return newMessages;
                });
              }
            }
          }
        }

        // Store the final message in the store
        if (assistantContent) {
          addMessage(mentorId, { role: 'assistant', content: assistantContent });

          // Store conversation in Supermemory (fire and forget)
          fetch('/api/mentors/chat', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mentorId,
              userMessage: content,
              assistantResponse: assistantContent,
            }),
          }).catch(console.error);
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          // Request was cancelled
          return;
        }
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        // Remove the last (failed) assistant message
        setLocalMessages((prev) => {
          const newMessages = [...prev];
          if (newMessages[newMessages.length - 1]?.role === 'assistant') {
            newMessages.pop();
          }
          return newMessages;
        });
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [mentorId, localMessages, addMessage]
  );

  const clearChat = useCallback(() => {
    setLocalMessages([]);
    setError(null);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    messages: localMessages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
}
