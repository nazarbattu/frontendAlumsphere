'use client'

import React from 'react';
import { Box, Typography, IconButton, Paper, Button, TextField, Tooltip, Fade, Popover } from '@mui/material';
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
  const [attachedFiles, setAttachedFiles] = React.useState<File[]>([]);
  const [emojiAnchorEl, setEmojiAnchorEl] = React.useState<HTMLElement | null>(null);
  
  // Use ref to prevent duplicate sends during React StrictMode
  const sendingRef = React.useRef(false);
  const lastMessageRef = React.useRef('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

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
        sendMessage(html, replyTo, attachedFiles);
      } else {
        sendMessage(html, undefined, attachedFiles);
      }
      
      setMessageText('');
      setAttachedFiles([]); // Clear attached files after sending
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
  }, [messageText, isSending, editMode, replyTo, sendMessage, editMessage, setEditMode, attachedFiles]);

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

  const handleEmojiClick = (event: React.MouseEvent<HTMLElement>) => {
    setEmojiAnchorEl(event.currentTarget);
    setIsEmojiPickerOpen(true);
  };

  const handleEmojiClose = () => {
    setEmojiAnchorEl(null);
    setIsEmojiPickerOpen(false);
  };

  const handleEmojiSelect = (emoji: any) => {
    setMessageText(prev => prev + emoji.native);
    handleEmojiClose();
  };

  const handleFileAttach = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setAttachedFiles(prev => [...prev, ...newFiles]);
    }
    // Reset the input value so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const canSend = (messageText.trim().length > 0 || attachedFiles.length > 0) && !isSending;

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

      {/* Attached Files Preview */}
      {attachedFiles.length > 0 && (
        <Fade in={attachedFiles.length > 0} timeout={300}>
          <Box sx={{ mb: 2 }}>
            <Paper sx={{ 
              p: 2, 
              bgcolor: 'rgba(76, 6, 76, 0.05)', 
              border: '1px solid rgba(76, 6, 76, 0.2)',
              borderRadius: 3
            }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#4c064c', mb: 1 }}>
                Attached Files ({attachedFiles.length})
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {attachedFiles.map((file, index) => (
                  <Box key={index} sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    p: 1,
                    bgcolor: '#fff',
                    borderRadius: 1,
                    border: '1px solid #e0e0e0'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AttachFileIcon sx={{ fontSize: 16, color: '#666' }} />
                      <Typography variant="body2" sx={{ color: '#333' }}>
                        {file.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#666' }}>
                        ({(file.size / 1024).toFixed(1)} KB)
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => removeFile(index)}
                      sx={{ color: '#666', '&:hover': { color: '#e53e3e' } }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            </Paper>
          </Box>
        </Fade>
      )}
      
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
                onClick={handleFileAttach}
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
                onClick={handleEmojiClick}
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
            <Tooltip title={canSend ? "Send message" : "Type a message or attach files to send"} placement="top">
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
      </Box>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        style={{ display: 'none' }}
        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
      />

      {/* Emoji Picker Popover */}
      <Popover
        open={isEmojiPickerOpen}
        anchorEl={emojiAnchorEl}
        onClose={handleEmojiClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box sx={{ p: 1 }}>
          {/* Simple Emoji Grid - Replace with emoji-mart in production */}
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(8, 1fr)', 
            gap: 1,
            maxWidth: 320,
            maxHeight: 200,
            overflow: 'auto'
          }}>
            {['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'].map((emoji, index) => (
              <IconButton
                key={index}
                onClick={() => handleEmojiSelect({ native: emoji })}
                sx={{
                  fontSize: '1.5rem',
                  p: 0.5,
                  '&:hover': {
                    bgcolor: 'rgba(76, 6, 76, 0.1)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                {emoji}
              </IconButton>
            ))}
          </Box>
        </Box>
      </Popover>
    </Box>
  );
};

export default ChatInput;