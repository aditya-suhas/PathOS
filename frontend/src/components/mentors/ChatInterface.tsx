'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Paperclip, Smile, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import { MessageBubble } from './MessageBubble';
import { useMentorChat } from '@/hooks/useMentorChat';
import { Mentor } from '@/stores/mentorStore';
import { cn } from '@/lib/utils';

interface ChatInterfaceProps {
  mentor: Mentor;
  className?: string;
}

// Suggested quick messages
const quickMessages = [
  "Hi! I'd love to learn more about your career journey.",
  'What advice would you give someone just starting out?',
  'Can you review my portfolio and give feedback?',
  "What's the most important skill to develop?",
];

export function ChatInterface({ mentor, className }: ChatInterfaceProps) {
  const { messages, isLoading, error, sendMessage } = useMentorChat(mentor.id);
  const [inputValue, setInputValue] = useState('');
  const [showQuickMessages, setShowQuickMessages] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Hide quick messages once user sends a message
  useEffect(() => {
    if (messages.length > 0) {
      setShowQuickMessages(false);
    }
  }, [messages.length]);

  const handleSend = async () => {
    const content = inputValue.trim();
    if (!content || isLoading) return;

    setInputValue('');
    await sendMessage(content);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickMessage = (message: string) => {
    setInputValue(message);
    setShowQuickMessages(false);
    inputRef.current?.focus();
  };

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Welcome message */}
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
              {mentor.name.charAt(0)}
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
              Chat with {mentor.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              {mentor.title} at {mentor.company}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 max-w-sm mx-auto">
              {mentor.bio}
            </p>
          </motion.div>
        )}

        {/* Quick message suggestions */}
        {showQuickMessages && messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-2"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-3">
              Start with one of these:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {quickMessages.map((msg, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickMessage(msg)}
                  className="px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {msg}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Messages */}
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            content={message.content}
            role={message.role}
            mentorName={message.role === 'assistant' ? mentor.name : undefined}
            mentorInitial={message.role === 'assistant' ? mentor.name.charAt(0) : undefined}
            timestamp={message.timestamp}
          />
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <MessageBubble
            content=""
            role="assistant"
            mentorInitial={mentor.name.charAt(0)}
            isTyping
          />
        )}

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Failed to send message. Please try again.</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center gap-2">
          <button
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Attach file"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${mentor.name}...`}
              className="w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-full border-0 focus:ring-2 focus:ring-primary-500 outline-none"
              disabled={isLoading}
            />
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              title="Add emoji"
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="rounded-full w-10 h-10 p-0 flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-2">
          AI-powered mentor chat • Conversations stored securely
        </p>
      </div>
    </div>
  );
}

export default ChatInterface;
