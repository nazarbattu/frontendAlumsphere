'use client'

import React from 'react';
import { Box, Typography, IconButton, Paper, Button, TextField, Tooltip, Fade } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import CancelIcon from '@mui/icons-material/Cancel';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import { useChat } from '@/contexts/ChatContext';

const ChatInput: React.FC = () => {
  const { sendMessage, replyTo, setReplyTo, editMode, setEditMode, editMessage } = useChat();
  const [messageText, setMessageText] = React.useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);
  
  // Use ref to prevent duplicate sends during React StrictMode
  const sendingRef = React.useRef(false);
  const lastMessageRef = React.useRef('');

  const handleSend = React.useCallback(() => {
    const trimmedMessage = messageText.trim();
    
    // Multiple protection layers against duplicate sends
    if (!trimmedMessage || isSending || sendingRef.current) {
      return;
    }
    
    // Check if this is the same message being sent again
    if (lastMessageRef.current === trimmedMessage) {
      console.log('Preventing duplicate message send:', trimmedMessage);
      return;
    }
    
    // Set all sending flags
    setIsSending(true);
    sendingRef.current = true;
    lastMessageRef.current = trimmedMessage;
    
    try {
      const html = `<p>${trimmedMessage}</p>`;
      
      if (editMode) {
        editMessage(editMode.msgId, html);
        setEditMode(null);
      } else if (replyTo) {
        sendMessage(html, replyTo);
      } else {
        sendMessage(html);
      }
      
      setMessageText('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      // Reset all sending flags
      setIsSending(false);
      sendingRef.current = false;
      // Clear the last message ref after a short delay
      setTimeout(() => {
        lastMessageRef.current = '';
      }, 1000);
    }
  }, [messageText, isSending, editMode, replyTo, sendMessage, editMessage, setEditMode]);

  const handleKeyPress = React.useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      handleSend();
    }
  }, [handleSend]);

  const handleSendClick = React.useCallback(() => {
    handleSend();
  }, [handleSend]);

  const handleCancelReply = () => {
    setReplyTo(null);
  };

  const handleCancelEdit = () => {
    setEditMode(null);
  };

  const canSend = messageText.trim().length > 0 && !isSending;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Reply Preview */}
      <Fade in={!!replyTo} timeout={300}>
        <Box>
          {replyTo && (
            <Paper sx={{ 
              mb: 2, 
              p: 2, 
              bgcolor: 'rgba(76, 6, 76, 0.05)', 
              border: '1px solid rgba(76, 6, 76, 0.2)',
              borderRadius: 3,
              boxShadow: '0 2px 8px rgba(76, 6, 76, 0.1)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 4,
                bgcolor: '#4c064c',
                borderRadius: '2px 0 0 2px'
              }
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#4c064c' }}>
                  Replying to {replyTo.user}
                </Typography>
                <IconButton 
                  size="small" 
                  onClick={handleCancelReply}
                  sx={{
                    color: '#666',
                    '&:hover': {
                      bgcolor: 'rgba(76, 6, 76, 0.1)',
                      color: '#4c064c'
                    }
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ 
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontStyle: 'italic'
              }}>
                {replyTo.html.replace(/<[^>]*>/g, '')}
              </Typography>
            </Paper>
          )}
        </Box>
      </Fade>

      {/* Edit Mode */}
      <Fade in={!!editMode} timeout={300}>
        <Box>
          {editMode && (
            <Paper sx={{ 
              mb: 2, 
              p: 2, 
              bgcolor: 'rgba(255, 193, 7, 0.1)', 
              border: '1px solid rgba(255, 193, 7, 0.3)',
              borderRadius: 3,
              boxShadow: '0 2px 8px rgba(255, 193, 7, 0.2)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 4,
                bgcolor: '#ffc107',
                borderRadius: '2px 0 0 2px'
              }
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#856404' }}>
                  Editing message
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => {
                      const html = `<p>${messageText}</p>`;
                      editMessage(editMode.msgId, html);
                      setEditMode(null);
                      setMessageText('');
                    }}
                    sx={{ 
                      bgcolor: '#4c064c',
                      '&:hover': { bgcolor: '#3a054a' },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600
                    }}
                  >
                    <CheckIcon fontSize="small" sx={{ mr: 0.5 }} />
                    Save
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleCancelEdit}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      borderColor: '#666',
                      color: '#666',
                      '&:hover': {
                        borderColor: '#4c064c',
                        color: '#4c064c'
                      }
                    }}
                  >
                    <CancelIcon fontSize="small" sx={{ mr: 0.5 }} />
                    Cancel
                  </Button>
                </Box>
              </Box>
            </Paper>
          )}
        </Box>
      </Fade>
      
      {/* Enhanced Chat Input */}
      <Box sx={{
        borderTop: '1px solid #e0e0e0',
        bgcolor: '#fafafa',
        borderRadius: 0,
        transition: 'all 0.3s ease',
        boxShadow: isFocused ? '0 4px 20px rgba(76, 6, 76, 0.15)' : '0 2px 8px rgba(0, 0, 0, 0.05)',
        transform: isFocused ? 'translateY(-2px)' : 'translateY(0)',
        width: '100%',
        p: 1.5, // Reduced padding to make it shorter in height
      }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1,
          position: 'relative'
        }}>
          {/* Main Input Field */}
          <TextField
            multiline
            maxRows={2} // Reduced from 4 to 2 rows
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Type your message..."
            variant="outlined"
            size="small" // Changed from medium to small
            fullWidth
            disabled={isSending}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2, // Reduced border radius
                bgcolor: '#fff',
                transition: 'all 0.3s ease',
                minHeight: '40px', // Set minimum height
                '& fieldset': {
                  borderColor: isFocused ? '#4c064c' : '#ddd',
                  borderWidth: isFocused ? '2px' : '1px',
                  transition: 'all 0.3s ease'
                },
                '&:hover fieldset': {
                  borderColor: '#4c064c',
                  borderWidth: '2px'
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c',
                  borderWidth: '2px'
                },
                '& .MuiInputBase-input': {
                  fontSize: '0.9rem', // Slightly smaller font
                  lineHeight: 1.4,
                  padding: '8px 12px' // Reduced padding
                }
              },
              '& .MuiInputLabel-root': {
                color: '#666'
              }
            }}
          />
          
          {/* Action Buttons - Horizontal Layout */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'row', 
            gap: 0.5, // Reduced gap
            flexShrink: 0,
            alignItems: 'flex-end'
          }}>
            {/* File Attachment */}
            <Tooltip title="Attach file" placement="top">
              <IconButton
                size="small" // Changed from medium to small
                disabled={isSending}
                sx={{
                  color: '#666',
                  bgcolor: 'rgba(0, 0, 0, 0.04)',
                  '&:hover': { 
                    color: '#4c064c',
                    bgcolor: 'rgba(76, 6, 76, 0.1)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease',
                  width: 32, // Reduced from 40 to 32
                  height: 32 // Reduced from 40 to 32
                }}
              >
                <AttachFileIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Emoji Picker */}
            <Tooltip title="Add emoji" placement="top">
              <IconButton
                size="small" // Changed from medium to small
                onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
                disabled={isSending}
                sx={{
                  color: '#666',
                  bgcolor: 'rgba(0, 0, 0, 0.04)',
                  '&:hover': { 
                    color: '#4c064c',
                    bgcolor: 'rgba(76, 6, 76, 0.1)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease',
                  width: 32, // Reduced from 40 to 32
                  height: 32 // Reduced from 40 to 32
                }}
              >
                <EmojiEmotionsIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Send Button */}
            <Tooltip title={canSend ? "Send message" : "Type a message to send"} placement="top">
              <IconButton
                size="small" // Changed from medium to small
                onClick={handleSendClick}
                disabled={!canSend}
                sx={{
                  color: canSend ? '#fff' : '#ccc',
                  bgcolor: canSend ? '#4c064c' : 'rgba(0, 0, 0, 0.04)',
                  width: 32, // Reduced from 40 to 32
                  height: 32, // Reduced from 40 to 32
                  '&:hover': { 
                    bgcolor: canSend ? '#3a054a' : 'rgba(0, 0, 0, 0.04)',
                    transform: canSend ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: canSend ? '0 4px 12px rgba(76, 6, 76, 0.3)' : 'none'
                  },
                  '&:disabled': {
                    cursor: 'not-allowed',
                    transform: 'scale(1)'
                  },
                  transition: 'all 0.2s ease',
                  boxShadow: canSend ? '0 2px 8px rgba(76, 6, 76, 0.2)' : 'none'
                }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        
        {/* Character Counter - Simplified */}
        {isFocused && (
          <Fade in={isFocused} timeout={200}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              alignItems: 'center',
              mt: 0.5, // Reduced margin
              px: 1
            }}>
              <Typography 
                variant="caption" 
                color={messageText.length > 500 ? 'error' : 'text.secondary'}
                sx={{ fontWeight: 500 }}
              >
                {messageText.length}/1000
              </Typography>
            </Box>
          </Fade>
        )}
        
        {/* Emoji Picker Placeholder */}
        <Fade in={isEmojiPickerOpen} timeout={200}>
          <Box>
            {isEmojiPickerOpen && (
              <Box sx={{ 
                mt: 2, 
                p: 2, 
                bgcolor: '#fff', 
                borderRadius: 3, 
                border: '1px solid #e0e0e0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                textAlign: 'center'
              }}>
                <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>
                  🎉 Emoji picker coming soon!
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  You'll be able to add emojis, GIFs, and reactions here
                </Typography>
              </Box>
            )}
          </Box>
        </Fade>
      </Box>
    </Box>
  );
};

export default ChatInput; 