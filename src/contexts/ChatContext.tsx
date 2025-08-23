'use client';

import React, { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode } from 'react';

// Types for chat functionality
export interface ChatMessage {
  id: string;
  user: string;
  html: string;
  timestamp: string;
  isCurrentUser: boolean;
  edited?: boolean;
  replyTo?: {
    id: string;
    user: string;
    html: string;
  };
  files?: Array<{
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
    preview?: string;
  }>;
  reactions?: Array<{
    emoji: string;
    users: string[];
  }>;
}

export interface MessageSection {
  date: string;
  messages: ChatMessage[];
}

export interface ReplyTo {
  id: string;
  user: string;
  html: string;
}

export interface EditMode {
  msgId: string;
  content: string;
}

interface ChatContextType {
  messages: MessageSection[];
  isTyping: boolean;
  currentUser: string;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  sendMessage: (html: string, replyTo?: ReplyTo, files?: any[]) => void;
  editMessage: (msgId: string, html: string, files?: any[]) => void;
  addReaction: (msgId: string, emoji: string, user: string) => void;
  removeReaction: (msgId: string, emoji: string, user: string) => void;
  setReplyTo: (replyTo: ReplyTo | null) => void;
  setEditMode: (editMode: EditMode | null) => void;
  replyTo: ReplyTo | null;
  editMode: EditMode | null;
  // For future socket integration
  connectToChat: (chatId: string) => void;
  disconnectFromChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<MessageSection[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [replyTo, setReplyTo] = useState<ReplyTo | null>(null);
  const [editMode, setEditMode] = useState<EditMode | null>(null);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock current user - replace with actual user from UserContext later
  const currentUser = "John Doe";

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mock typing indicator
  useEffect(() => {
    if (messages.length > 0) {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [messages]);

  // Helper function to get today's date string
  const getTodayString = () => {
    const today = new Date();
    return today.toDateString();
  };

  // Helper function to format time
  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Send message function
  const sendMessage = useCallback((html: string, replyTo?: ReplyTo, files?: any[]) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      user: currentUser,
      html,
      timestamp: formatTime(),
      isCurrentUser: true,
      replyTo,
      files,
    };

    const today = getTodayString();
    
    setMessages(prev => {
      const newMessages = [...prev];
      const todaySection = newMessages.find(section => section.date === today);
      
      if (todaySection) {
        todaySection.messages.push(newMessage);
      } else {
        newMessages.push({
          date: today,
          messages: [newMessage]
        });
      }
      
      return newMessages;
    });

    // Clear reply and edit mode
    setReplyTo(null);
    setEditMode(null);
  }, [currentUser]);

  // Edit message function
  const editMessage = useCallback((msgId: string, html: string, files?: any[]) => {
    setMessages(prev => {
      const newMessages = [...prev];
      
      for (const section of newMessages) {
        const messageIndex = section.messages.findIndex(msg => msg.id === msgId);
        if (messageIndex !== -1) {
          section.messages[messageIndex] = {
            ...section.messages[messageIndex],
            html,
            edited: true,
            files: files || section.messages[messageIndex].files,
          };
          break;
        }
      }
      
      return newMessages;
    });
  }, []);

  // Add reaction function
  const addReaction = useCallback((msgId: string, emoji: string, user: string) => {
    setMessages(prev => {
      const newMessages = [...prev];
      
      for (const section of newMessages) {
        const message = section.messages.find(msg => msg.id === msgId);
        if (message) {
          if (!message.reactions) {
            message.reactions = [];
          }
          
          const existingReaction = message.reactions.find(r => r.emoji === emoji);
          if (existingReaction) {
            if (!existingReaction.users.includes(user)) {
              existingReaction.users.push(user);
            }
          } else {
            message.reactions.push({
              emoji,
              users: [user]
            });
          }
          break;
        }
      }
      
      return newMessages;
    });
  }, []);

  // Remove reaction function
  const removeReaction = useCallback((msgId: string, emoji: string, user: string) => {
    setMessages(prev => {
      const newMessages = [...prev];
      
      for (const section of newMessages) {
        const message = section.messages.find(msg => msg.id === msgId);
        if (message && message.reactions) {
          const reaction = message.reactions.find(r => r.emoji === emoji);
          if (reaction) {
            reaction.users = reaction.users.filter(u => u !== user);
            if (reaction.users.length === 0) {
              message.reactions = message.reactions.filter(r => r.emoji !== emoji);
            }
          }
          break;
        }
      }
      
      return newMessages;
    });
  }, []);

  // Connect to chat (for future socket integration)
  const connectToChat = useCallback((chatId: string) => {
    setCurrentChatId(chatId);
    // TODO: Implement socket connection here
    console.log(`Connecting to chat: ${chatId}`);
  }, []);

  // Disconnect from chat (for future socket integration)
  const disconnectFromChat = useCallback(() => {
    setCurrentChatId(null);
    // TODO: Implement socket disconnection here
    console.log('Disconnecting from chat');
  }, []);

  // Add some mock messages for testing
  useEffect(() => {
    const mockMessages: MessageSection[] = [
      {
        date: getTodayString(),
        messages: [
          {
            id: '1',
            user: 'Alice Johnson',
            html: 'Hey everyone! Welcome to the AlumSphere chat! 👋',
            timestamp: '9:00 AM',
            isCurrentUser: false,
            reactions: [
              { emoji: '👋', users: ['John Doe', 'Bob Smith'] },
              { emoji: '🎉', users: ['Alice Johnson'] }
            ]
          },
          {
            id: '2',
            user: 'Bob Smith',
            html: 'Thanks Alice! Excited to be here. How is everyone doing?',
            timestamp: '9:05 AM',
            isCurrentUser: false
          },
          {
            id: '3',
            user: currentUser,
            html: 'Great to see everyone! This platform looks amazing.',
            timestamp: '9:10 AM',
            isCurrentUser: true
          }
        ]
      }
    ];
    
    setMessages(mockMessages);
  }, [currentUser]);

  const value: ChatContextType = {
    messages,
    isTyping,
    currentUser,
    messagesEndRef,
    sendMessage,
    editMessage,
    addReaction,
    removeReaction,
    setReplyTo,
    setEditMode,
    replyTo,
    editMode,
    connectToChat,
    disconnectFromChat,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
