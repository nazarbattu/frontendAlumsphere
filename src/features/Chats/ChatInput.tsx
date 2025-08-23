'use client'

import React from 'react';
import { Box, Typography, IconButton, Paper, Button, TextField } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import CancelIcon from '@mui/icons-material/Cancel';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import { useChat } from '@/contexts/ChatContext';
// TODO: TipTapChatInput is complex and might cause issues - implement simpler version first
// import dynamic from 'next/dynamic';
// const TipTapChatInput = dynamic(() => import('./TipTapChatInput'), { ssr: false });

const ChatInput: React.FC = () => {
  const { sendMessage, replyTo, setReplyTo, editMode, setEditMode, editMessage } = useChat();
  const [messageText, setMessageText] = React.useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = React.useState(false);

  const handleSend = () => {
    if (!messageText.trim()) return;
    
    const html = `<p>${messageText}</p>`;
    
    if (editMode) {
      editMessage(editMode.msgId, html);
      setEditMode(null);
    } else if (replyTo) {
      sendMessage(html, replyTo);
    } else {
      sendMessage(html);
    }
    
    setMessageText('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCancelReply = () => {
    setReplyTo(null);
  };

  const handleCancelEdit = () => {
    setEditMode(null);
  };

  const handleHighlightMessage = (messageId: string) => {
    try {
      const targetMessage = document.getElementById(`message-${messageId}`);
      if (targetMessage) {
        targetMessage.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
        targetMessage.style.backgroundColor = 'rgba(76, 6, 76, 0.1)';
        targetMessage.style.borderRadius = '6px';
        targetMessage.style.padding = '16px';
        targetMessage.style.margin = '8px 8px';
        setTimeout(() => {
          if (targetMessage) {
            targetMessage.style.backgroundColor = '';
            targetMessage.style.borderRadius = '';
            targetMessage.style.padding = '';
            targetMessage.style.margin = '';
          }
        }, 500);
      }
    } catch (error) {
      console.warn('Error highlighting target message:', error);
    }
  };

  return (
    <Box>
      {/* Reply preview */}
      {replyTo && (
        <Paper sx={{
          mx: 2,
          mb: 1,
          p: 1.5,
          bgcolor: 'rgba(76, 6, 76, 0.05)',
          borderRadius: 2,
          borderLeft: '4px solid #4c064c',
          position: 'relative',
          cursor: 'pointer',
          '&:hover': {
            bgcolor: 'rgba(76, 6, 76, 0.1)',
          }
        }}
        onClick={() => handleHighlightMessage(replyTo.id)}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ 
              fontSize: '0.75rem', 
              color: '#4c064c', 
              fontWeight: 600,
              mb: 0.5
            }}>
              Replying to {replyTo.user}
            </Typography>
            <Typography sx={{ 
              fontSize: '0.85rem', 
              color: '#666', 
              fontStyle: 'italic',
              lineHeight: 1.3
            }}
            component="div"
            dangerouslySetInnerHTML={{ __html: replyTo.html }}
          />
          </Box>
          <IconButton 
            size="small" 
            onClick={handleCancelReply}
            sx={{ 
              color: '#666',
              p: 0.5,
              '&:hover': { color: '#4c064c' }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Paper>
      )}

      {/* Edit mode preview */}
      {editMode && (
        <Paper sx={{
          mx: 2,
          mb: 1,
          p: 1.5,
          bgcolor: 'rgba(255, 152, 0, 0.05)',
          borderRadius: 2,
          borderLeft: '4px solid #ff9800',
          position: 'relative',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ 
                fontSize: '0.75rem', 
                color: '#ff9800', 
                fontWeight: 600,
                mb: 0.5
              }}>
                Editing message
              </Typography>
              <Typography sx={{ 
                fontSize: '0.85rem', 
                color: '#666', 
                fontStyle: 'italic',
                lineHeight: 1.3
              }}>
                {editMode.content}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<CheckIcon />}
                onClick={handleSend}
                sx={{
                  bgcolor: '#4c064c',
                  color: 'white',
                  px: 1,
                  py: 0.5,
                  fontSize: '0.75rem',
                  '&:hover': { bgcolor: '#3a054a' }
                }}
              >
                Save
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={handleCancelEdit}
                sx={{
                  borderColor: '#666',
                  color: '#666',
                  px: 1,
                  py: 0.5,
                  fontSize: '0.75rem',
                  '&:hover': { 
                    borderColor: '#4c064c',
                    color: '#4c064c'
                  }
                }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Paper>
      )}
      
      {/* Simple Chat Input */}
      <Box sx={{
        borderTop: '1px solid #eee',
        bgcolor: '#faf6fa',
        boxShadow: '0 2px 12px 0 rgba(76,6,76,0.06)',
        borderRadius: 3,
        transition: 'box-shadow 0.2s',
        width: '100%',
        p: 2,
      }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1,
        }}>
          <TextField
            multiline
            maxRows={4}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
            variant="outlined"
            size="small"
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#fff',
                '& fieldset': {
                  borderColor: '#ddd',
                },
                '&:hover fieldset': {
                  borderColor: '#4c064c',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c',
                },
              },
            }}
          />
          
          <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
            <IconButton
              size="small"
              sx={{
                color: '#666',
                '&:hover': { color: '#4c064c' },
              }}
            >
              <AttachFileIcon fontSize="small" />
            </IconButton>
            
            <IconButton
              size="small"
              onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
              sx={{
                color: '#666',
                '&:hover': { color: '#4c064c' },
              }}
            >
              <EmojiEmotionsIcon fontSize="small" />
            </IconButton>
            
            <IconButton
              size="small"
              onClick={handleSend}
              disabled={!messageText.trim()}
              sx={{
                color: messageText.trim() ? '#4c064c' : '#ccc',
                bgcolor: messageText.trim() ? 'rgba(76, 6, 76, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  bgcolor: messageText.trim() ? 'rgba(76, 6, 76, 0.2)' : 'rgba(0, 0, 0, 0.05)'
                },
                '&:disabled': {
                  cursor: 'not-allowed',
                },
              }}
            >
              <SendIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
        
        {/* TODO: Implement emoji picker when needed */}
        {isEmojiPickerOpen && (
          <Box sx={{ 
            mt: 1, 
            p: 1, 
            bgcolor: '#fff', 
            borderRadius: 2, 
            border: '1px solid #ddd',
            textAlign: 'center'
          }}>
            <Typography variant="caption" sx={{ color: '#666' }}>
              Emoji picker coming soon...
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ChatInput; 