'use client';

import React, { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode } from 'react';
import { useUser } from './UserContext';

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
  sendMessage: (html: string, replyTo?: ReplyTo, files?: File[]) => void;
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
  const { user } = useUser();
  
  // Track recent messages to prevent duplicates
  const recentMessagesRef = useRef<Set<string>>(new Set());

  // Get current user name from UserContext, fallback to "Anonymous" if not available
  const currentUser = user?.userName || "Anonymous";

  // Debug: Log when user data changes
  useEffect(() => {
    console.log('ChatContext: User data updated:', user);
    console.log('ChatContext: Current user name:', currentUser);
  }, [user, currentUser]);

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

  // Helper function to create a unique message identifier
  const createMessageId = (html: string, timestamp: string) => {
    return `${currentUser}-${html}-${timestamp}`;
  };

  // Send message function
  const sendMessage = useCallback((html: string, replyTo?: ReplyTo, files?: File[]) => {
    const timestamp = formatTime();
    const messageId = createMessageId(html, timestamp);
    
    // Check if this exact message was recently sent
    if (recentMessagesRef.current.has(messageId)) {
      console.log('Preventing duplicate message in ChatContext:', messageId);
      return;
    }
    
    // Add to recent messages set
    recentMessagesRef.current.add(messageId);
    
    // Clean up old messages from the set after 5 seconds
    setTimeout(() => {
      recentMessagesRef.current.delete(messageId);
    }, 5000);

    // Process files if provided
    const processedFiles = files?.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      name: file.name,
      type: file.type,
      size: file.size,
      url: URL.createObjectURL(file), // Create object URL for preview
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    })) || [];

    const newMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      user: currentUser,
      html,
      timestamp,
      isCurrentUser: true,
      replyTo,
      files: processedFiles,
    };

    console.log('Sending message as:', currentUser, 'with ID:', newMessage.id, 'Files:', processedFiles.length);

    const today = getTodayString();
    
    setMessages(prev => {
      const newMessages = [...prev];
      const todaySection = newMessages.find(section => section.date === today);
      
      if (todaySection) {
        // Additional check: don't add if the last message is identical
        const lastMessage = todaySection.messages[todaySection.messages.length - 1];
        if (lastMessage && 
            lastMessage.user === currentUser && 
            lastMessage.html === html && 
            lastMessage.timestamp === timestamp) {
          console.log('Preventing duplicate message in state update');
          return prev;
        }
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
        const messageIndex = section.messages.findIndex(msg => msg.id === msgId);
        if (messageIndex !== -1) {
          const message = section.messages[messageIndex];
          const existingReaction = message.reactions?.find(r => r.emoji === emoji);
          
          if (existingReaction) {
            if (!existingReaction.users.includes(user)) {
              existingReaction.users.push(user);
            }
          } else {
            if (!message.reactions) message.reactions = [];
            message.reactions.push({ emoji, users: [user] });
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
        const messageIndex = section.messages.findIndex(msg => msg.id === msgId);
        if (messageIndex !== -1) {
          const message = section.messages[messageIndex];
          const reaction = message.reactions?.find(r => r.emoji === emoji);
          
          if (reaction) {
            reaction.users = reaction.users.filter(u => u !== user);
            if (reaction.users.length === 0) {
              message.reactions = message.reactions?.filter(r => r.emoji !== emoji);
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
    console.log('Connecting to chat:', chatId);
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
              { emoji: '👋', users: [currentUser, 'Bob Smith'] },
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
