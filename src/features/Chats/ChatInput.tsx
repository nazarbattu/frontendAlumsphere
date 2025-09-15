'use client'

import React from 'react';
import { Box, Typography, IconButton, Paper, Button, TextField, Tooltip, Fade, Popover } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import CancelIcon from '@mui/icons-material/Cancel';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import FormatStrikethroughIcon from '@mui/icons-material/FormatStrikethrough';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill';
import FormatSizeIcon from '@mui/icons-material/FormatSize';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import LinkIcon from '@mui/icons-material/Link';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import DeleteIcon from '@mui/icons-material/Delete';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';
import { useChat } from '@/contexts/ChatContext';

const ChatInput: React.FC = () => {
  const { sendMessage, replyTo, setReplyTo, editMode, setEditMode, editMessage } = useChat();
  const [messageText, setMessageText] = React.useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);
  const [attachedFiles, setAttachedFiles] = React.useState<File[]>([]);
  const [emojiAnchorEl, setEmojiAnchorEl] = React.useState<HTMLElement | null>(null);
  const [showFormattingToolbar, setShowFormattingToolbar] = React.useState(false);
  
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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const toggleFormattingToolbar = () => {
    setShowFormattingToolbar(!showFormattingToolbar);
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
              bgcolor: 'rgba(76, 6, 76, 0.2)', 
              border: '1px solid rgba(76, 6, 76, 0.4)',
              borderRadius: 3,
              boxShadow: '0 2px 8px rgba(76, 6, 76, 0.2)',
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
                    color: '#888',
                    '&:hover': {
                      bgcolor: 'rgba(76, 6, 76, 0.2)',
                      color: '#4c064c'
                    }
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="body2" sx={{ 
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontStyle: 'italic',
                color: '#b0b0b0'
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
              bgcolor: 'rgba(255, 193, 7, 0.2)', 
              border: '1px solid rgba(255, 193, 7, 0.4)',
              borderRadius: 3,
              boxShadow: '0 2px 8px rgba(255, 193, 7, 0.3)',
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
                      borderColor: '#888',
                      color: '#888',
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
              bgcolor: 'rgba(76, 6, 76, 0.2)', 
              border: '1px solid rgba(76, 6, 76, 0.4)',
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
                    bgcolor: '#1a1a1a',
                    borderRadius: 1,
                    border: '1px solid #333'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AttachFileIcon sx={{ fontSize: 16, color: '#888' }} />
                      <Typography variant="body2" sx={{ color: '#e0e0e0' }}>
                        {file.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#888' }}>
                        ({(file.size / 1024).toFixed(1)} KB)
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => removeFile(index)}
                      sx={{ color: '#888', '&:hover': { color: '#e53e3e' } }}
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
      
      {/* Formatting Toolbar */}
      {showFormattingToolbar && (
        <Fade in={showFormattingToolbar} timeout={200}>
          <Box sx={{
            bgcolor: '#2a2a2a',
            borderTop: '1px solid #333',
            p: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            flexWrap: 'wrap',
            borderRadius: '6px 6px 0 0'
          }}>
            {/* Text Formatting */}
            <Tooltip title="Bold" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `**${selectedText}**` + messageText.substring(end);
                    setMessageText(newText);
                    // Restore focus and selection
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 2, end + 2);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatBoldIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Italic" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `*${selectedText}*` + messageText.substring(end);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 1, end + 1);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatItalicIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Underline" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `__${selectedText}__` + messageText.substring(end);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 2, end + 2);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatUnderlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Strikethrough" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `~~${selectedText}~~` + messageText.substring(end);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 2, end + 2);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatStrikethroughIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Lists */}
            <Tooltip title="Bullet List" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const newText = messageText.substring(0, start) + `• ` + messageText.substring(start);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 2, start + 2);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatListBulletedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Numbered List" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const newText = messageText.substring(0, start) + `1. ` + messageText.substring(start);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 3, start + 3);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatListNumberedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Advanced Formatting */}
            <Tooltip title="Text Color" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `[color=red]${selectedText}[/color]` + messageText.substring(end);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 12, end + 12);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatColorFillIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Font Size" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `[size=large]${selectedText}[/size]` + messageText.substring(end);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 13, end + 13);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <FormatSizeIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Insert Link" placement="top">
              <IconButton 
                size="small" 
                onClick={() => {
                  const textarea = document.querySelector('textarea');
                  if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const selectedText = messageText.substring(start, end);
                    const newText = messageText.substring(0, start) + `[url=https://example.com]${selectedText}[/url]` + messageText.substring(end);
                    setMessageText(newText);
                    setTimeout(() => {
                      textarea.focus();
                      textarea.setSelectionRange(start + 25, end + 25);
                    }, 0);
                  }
                }}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' }
                }}
              >
                <LinkIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Clear/Delete */}
            <Tooltip title="Clear Message" placement="top">
              <IconButton 
                size="small" 
                onClick={() => setMessageText('')}
                sx={{ 
                  color: '#888', 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRadius: '4px',
                  '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.2)' },
                  ml: 'auto'
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Fade>
      )}
      
      {/* STABLE Chat Input Container - No animations that affect position */}
      <Box sx={{
        borderTop: showFormattingToolbar ? 'none' : '1px solid #333',
        bgcolor: '#2a2a2a',
        borderRadius: showFormattingToolbar ? '0 0 6px 6px' : '6px',
        boxShadow: isFocused ? '0 4px 16px rgba(76, 6, 76, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.1)',
        width: '100%',
        p: 1.5,
        border: isFocused ? '1px solid #4c064c' : '1px solid #333',
        position: 'relative',
        zIndex: 1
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
            maxRows={2}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Message general..."
            variant="outlined"
            size="small"
            fullWidth
            disabled={isSending}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '4px',
                bgcolor: '#1a1a1a',
                minHeight: '40px',
                '& fieldset': {
                  borderColor: 'transparent',
                  borderWidth: '0px'
                },
                '&:hover fieldset': {
                  borderColor: 'transparent',
                  borderWidth: '0px'
                },
                '&.Mui-focused fieldset': {
                  borderColor: 'transparent',
                  borderWidth: '0px'
                },
                '& .MuiInputBase-input': {
                  fontSize: '0.9rem',
                  lineHeight: 1.4,
                  padding: '8px 12px',
                  color: '#e0e0e0'
                }
              },
              '& .MuiInputLabel-root': {
                color: '#888'
              }
            }}
          />
          
          {/* Action Buttons - STABLE positioning */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'row', 
            gap: 0.5,
            flexShrink: 0,
            alignItems: 'flex-end'
          }}>
            {/* Formatting Toggle */}
            <Tooltip title="Formatting options" placement="top">
              <IconButton
                size="small"
                onClick={toggleFormattingToolbar}
                sx={{
                  color: showFormattingToolbar ? '#4c064c' : '#888',
                  bgcolor: showFormattingToolbar ? 'rgba(76, 6, 76, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                  '&:hover': { 
                    color: '#4c064c',
                    bgcolor: 'rgba(76, 6, 76, 0.3)'
                  },
                  width: 32,
                  height: 32,
                  borderRadius: '6px'
                }}
              >
                <FormatSizeIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* File Attachment */}
            <Tooltip title="Attach file" placement="top">
              <IconButton
                size="small"
                disabled={isSending}
                onClick={handleFileAttach}
                sx={{
                  color: '#888',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  '&:hover': { 
                    color: '#4c064c',
                    bgcolor: 'rgba(76, 6, 76, 0.2)'
                  },
                  width: 32,
                  height: 32,
                  borderRadius: '6px'
                }}
              >
                <AttachFileIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Emoji Picker */}
            <Tooltip title="Add emoji" placement="top">
              <IconButton
                size="small"
                onClick={handleEmojiClick}
                disabled={isSending}
                sx={{
                  color: '#888',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  '&:hover': { 
                    color: '#4c064c',
                    bgcolor: 'rgba(76, 6, 76, 0.2)'
                  },
                  width: 32,
                  height: 32,
                  borderRadius: '6px'
                }}
              >
                <EmojiEmotionsIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            {/* Vertical Separator */}
            <Box sx={{
              width: '1px',
              height: 24,
              bgcolor: '#333',
              mx: 0.5
            }} />
            
            {/* Send Button */}
            <Tooltip title={canSend ? "Send message" : "Type a message or attach files to send"} placement="top">
              <IconButton
                size="small"
                onClick={handleSendClick}
                disabled={!canSend}
                sx={{
                  color: canSend ? '#fff' : '#666',
                  bgcolor: canSend ? '#4c064c' : 'rgba(255, 255, 255, 0.1)',
                  width: 32,
                  height: 32,
                  borderRadius: '6px',
                  '&:hover': { 
                    bgcolor: canSend ? '#3a054a' : 'rgba(255, 255, 255, 0.1)',
                    boxShadow: canSend ? '0 4px 16px rgba(76, 6, 76, 0.3)' : 'none'
                  },
                  '&:disabled': {
                    cursor: 'not-allowed'
                  },
                  boxShadow: canSend ? '0 2px 8px rgba(76, 6, 76, 0.2)' : 'none'
                }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        
        {/* Shift + Return hint */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          alignItems: 'center',
          mt: 0.5,
          px: 1.5
        }}>
          <Typography 
            variant="caption" 
            sx={{ 
              color: '#888',
              fontSize: '0.75rem',
              fontWeight: 400
            }}
          >
            Shift + Return to add a new line
          </Typography>
        </Box>
        
        {/* Character Counter - Simplified */}
        {isFocused && (
          <Fade in={isFocused} timeout={200}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              alignItems: 'center',
              mt: 1,
              px: 1.5
            }}>
              <Typography 
                variant="caption" 
                color={messageText.length > 800 ? 'error' : messageText.length > 500 ? 'warning.main' : 'text.secondary'}
                sx={{ 
                  fontWeight: 500,
                  fontSize: '0.75rem',
                  bgcolor: messageText.length > 800 ? 'rgba(244, 67, 54, 0.1)' : messageText.length > 500 ? 'rgba(255, 152, 0, 0.1)' : 'transparent',
                  px: 1,
                  py: 0.5,
                  borderRadius: '4px'
                }}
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
        disableRestoreFocus
        sx={{
          '& .MuiPaper-root': {
            marginLeft: {
              xs: '-40vw',
              sm: '-180px',
              md: '-220px',
            },
            maxWidth: {
              xs: '90vw',
              sm: '350px',
              md: '400px',
            },
            minWidth: '220px',
          }
        }}
      >
        <Box sx={{ p: 1 }}>
          <Picker
            data={data}
            onEmojiSelect={(emoji: any) => {
              setMessageText(prev => prev + emoji.native);
              handleEmojiClose();
            }}
            theme="light"
            previewPosition="none"
          />
        </Box>
      </Popover>
    </Box>
  );
};

export default ChatInput;