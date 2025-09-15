'use client'

import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Avatar, Paper, Divider, Tooltip, Menu, MenuItem, IconButton } from '@mui/material';
import { useChat } from '@/contexts/ChatContext';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ReplyOutlinedIcon from '@mui/icons-material/ReplyOutlined';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Popover from '@mui/material/Popover';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';
// TODO: ReportModal component doesn't exist in the project yet - uncomment when implemented
// import { ReportModal } from '../../report';
import {
  InsertDriveFile,
  Image as ImageIcon,
  VideoFile,
  PictureAsPdf,
  Description,
  Download,
  OpenInNew,
  Report,
  CheckCircle,
  Visibility,
  BookmarkBorder,
  MoreVert,
} from '@mui/icons-material';

const formatDate = (date: string) => {
  const d = new Date(date);
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  const day = d.getDate();
  const year = d.getFullYear();
  return `${month} ${day}, ${year}`;
};

// Utility function to safely render HTML content
const SafeHtmlContent: React.FC<{ html: string; sx?: any }> = ({ html, sx }) => {
  // Basic HTML sanitization - remove script tags and other potentially dangerous elements
  const sanitizedHtml = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');

  return (
    <Box
      component="div"
      sx={sx}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
};

interface ChatMessagesProps {
  onUserClick?: (user: { name: string; avatar?: string; location?: string; position?: string; company?: string; socialLinks?: any; email?: string }) => void;
}

const ChatMessages: React.FC<ChatMessagesProps> = ({ onUserClick }) => {
  const [isClient, setIsClient] = useState(false);
  const { messages, isTyping, messagesEndRef, addReaction, removeReaction, currentUser, setReplyTo, editMessage, setEditMode } = useChat();
  const [hoveredMsgId, setHoveredMsgId] = useState<string | null>(null);
  const [emojiAnchorEl, setEmojiAnchorEl] = useState<null | HTMLElement>(null);
  const [emojiMsgId, setEmojiMsgId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerOrigin, setPickerOrigin] = useState<{ anchorOrigin: any; transformOrigin: any }>({
    anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
    transformOrigin: { vertical: 'top', horizontal: 'left' },
  });
  const [tooltipOpen, setTooltipOpen] = useState<string | null>(null);
  const [tooltipTimeout, setTooltipTimeout] = useState<NodeJS.Timeout | null>(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuMsgId, setMenuMsgId] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportingMessage, setReportingMessage] = useState<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (tooltipOpen) {
        setTooltipOpen(null);
      }
    };

    const chatContainer = chatContainerRef.current;
    if (chatContainer) {
      chatContainer.addEventListener('scroll', handleScroll, { passive: true });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (chatContainer) {
        chatContainer.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, [tooltipOpen]);

  useEffect(() => {
    return () => {
      if (tooltipTimeout) {
        clearTimeout(tooltipTimeout);
      }
    };
  }, [tooltipTimeout]);

  const handlePlusClick = (e: React.MouseEvent<HTMLElement>, msgId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow < 350 && spaceAbove > spaceBelow) {
      setPickerOrigin({
        anchorOrigin: { vertical: 'top', horizontal: 'left' },
        transformOrigin: { vertical: 'bottom', horizontal: 'left' },
      });
    } else {
      setPickerOrigin({
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
        transformOrigin: { vertical: 'top', horizontal: 'left' },
      });
    }
    setEmojiAnchorEl(e.currentTarget);
    setEmojiMsgId(msgId);
    setPickerOpen(true);
  };

  const handlePopoverClose = () => {
    setEmojiAnchorEl(null);
    setEmojiMsgId(null);
    setPickerOpen(false);
  };

  const handleReplyClick = (msg: any) => {
    setReplyTo({
      id: msg.id,
      user: msg.user,
      html: msg.html
    });
  };

  const handleMenuClick = (e: React.MouseEvent<HTMLElement>, msgId: string) => {
    setMenuAnchorEl(e.currentTarget);
    setMenuMsgId(msgId);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setMenuMsgId(null);
  };

  const handleEditClick = (msg: any) => {
    setEditMode({
      msgId: msg.id,
      content: msg.html.replace(/<[^>]*>/g, '')
    });
    handleMenuClose();
  };

  const handleDeleteForMe = (msg: any) => {
    // TODO: Implement delete for me functionality
    console.log('Delete for me:', msg.id);
    handleMenuClose();
  };

  const handleDeleteForEveryone = (msg: any) => {
    // TODO: Implement delete for everyone functionality
    console.log('Delete for everyone:', msg.id);
    handleMenuClose();
  };

  const handleReport = (msg: any) => {
    setReportingMessage(msg);
    setReportModalOpen(true);
    handleMenuClose();
  };

  const handleReportSubmit = async (issueType: string, description: string) => {
    // TODO: Implement actual report submission to backend
    console.log('Submitting report:', {
      messageId: reportingMessage?.id,
      issueType,
      description,
      reportedBy: currentUser,
      reportedAt: new Date().toISOString()
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleReportModalClose = () => {
    setReportModalOpen(false);
    setReportingMessage(null);
  };

  if (!isClient) {
    return null;
  }

  return (
    <Box 
      ref={chatContainerRef}
      sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        overflowX: 'hidden',
        pb: 2, 
        bgcolor: '#1a1a1a', 
        position: 'relative',
        minHeight: 0,
        '&::-webkit-scrollbar': {
          width: '6px',
        },
        '&::-webkit-scrollbar-track': {
          bgcolor: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          bgcolor: 'rgba(76, 6, 76, 0.2)',
          borderRadius: '3px',
          '&:hover': {
            bgcolor: 'rgba(76, 6, 76, 0.3)',
          }
        }
      }} 
      className="chat-scrollbar"
    >
      {messages.map((section) => (
        <Box key={section.date} sx={{ mb: 0 }}>
          {/* Date label with horizontal lines */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2,
            gap: 2,
            py: 1,
            bgcolor: '#1a1a1a',
            position: 'sticky',
            top: 0,
            zIndex: 2,
          }}>
            <Divider sx={{ flex: 1, borderColor: 'rgba(255,255,255,0.1)' }} />
            <Paper sx={{ 
              px: 2,
              py: 0.5,
              bgcolor: 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '13px',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
              lineHeight: '1.38462',
              letterSpacing: '-0.025em',
              borderRadius: 2,
              boxShadow: 0,
              flexShrink: 0,
              zIndex: 1,
              position: 'relative',
            }}>
              {formatDate(section.date)}
            </Paper>
            <Divider sx={{ flex: 1, borderColor: 'rgba(255,255,255,0.1)' }} />
          </Box>
          
          {/* Messages for this date */}
          <Box sx={{ pl: 0 }}>
            {section.messages.map((msg) => (
              <Box 
                id={`message-${msg.id}`}
                key={msg.id} 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  mb: 1, 
                  px: 3, 
                  py: 0.5,
                  position: 'relative',
                  borderRadius: 2,
                  transition: 'background-color 0.2s ease',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                  }
                }}
                onMouseEnter={() => setHoveredMsgId(msg.id)}
                onMouseLeave={() => { if (!pickerOpen && !emojiAnchorEl) setHoveredMsgId(null); }}
                onFocus={() => setHoveredMsgId(msg.id)}
                onBlur={(e) => { 
                  const relatedTarget = e.relatedTarget as HTMLElement;
                  if (!pickerOpen && !emojiAnchorEl && (!relatedTarget || !e.currentTarget.contains(relatedTarget))) {
                    setHoveredMsgId(null);
                  }
                }}
                tabIndex={0}
              >
                {/* Avatar */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, flexShrink: 0 }}>
                  <Avatar sx={{ 
                    width: 36, 
                    height: 36, 
                    bgcolor: '#e6c6f7', 
                    color: '#4c064c', 
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    borderRadius: '6px'
                  }}>
                    {msg.user[0]}
                  </Avatar>
                </Box>

                {/* Message content */}
                <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, ml: 1 }}>
                  {/* Header with name, timestamp, and actions */}
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5, position: 'relative' }}>
                    {/* User name and timestamp */}
                    <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                      <Typography sx={{ 
                        fontSize: '15px',
                        color: '#fff',
                        fontWeight: 700,
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
                        lineHeight: '1.46668',
                        letterSpacing: '-0.025em',
                        cursor: 'pointer',
                        textDecoration: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                        }
                      }}
                      onClick={() => onUserClick && onUserClick({ name: msg.user })}
                      >
                        {msg.user}
                      </Typography>
                      <Typography sx={{ 
                        fontSize: '12px',
                        color: '#bbb',
                        fontWeight: 400,
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
                        lineHeight: '1.33334',
                        letterSpacing: '-0.025em',
                        ml: 1
                      }}>
                        {msg.timestamp}
                      </Typography>
                    </Box>

                    {/* Message hover menu bar */}
                    {hoveredMsgId === msg.id && (
                      <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 1,
                        py: 0.5,
                        bgcolor: '#2c2c2c',
                        borderRadius: 2,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                        zIndex: 2,
                        position: 'absolute',
                        right: 0,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        flexShrink: 0,
                      }}
                      onMouseDown={(e) => e.preventDefault()}
                      >
                        {/* React section */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton size="small" sx={{ p: 0.5, color: '#00d924', '&:hover': { bgcolor: 'rgba(0, 217, 36, 0.1)' } }} onClick={() => addReaction(msg.id, '👍', currentUser)}>
                            <span role="img" aria-label="thumbs up">👍</span>
                          </IconButton>
                          <IconButton size="small" sx={{ p: 0.5, color: '#00d924', '&:hover': { bgcolor: 'rgba(0, 217, 36, 0.1)' }}} onClick={() => addReaction(msg.id, '😂', currentUser)}>
                            <span role="img" aria-label="laugh">😂</span>
                          </IconButton>
                          <IconButton size="small" sx={{ p: 0.5, color: '#00d924', '&:hover': { bgcolor: 'rgba(0, 217, 36, 0.1)' }}} onClick={() => addReaction(msg.id, '😮', currentUser)}>
                            <span role="img" aria-label="wow">😮</span>
                          </IconButton>
                          <IconButton size="small" sx={{ p: 0.5, color: '#00d924', '&:hover': { bgcolor: 'rgba(0, 217, 36, 0.1)' }}} onClick={() => addReaction(msg.id, '😢', currentUser)}>
                            <span role="img" aria-label="cry">😢</span>
                          </IconButton>
                          <IconButton size="small" sx={{ p: 0.5, color: '#bbb',  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }}} onClick={e => handlePlusClick(e, msg.id)}>
                            <AddIcon fontSize="small" />
                          </IconButton>
                          
                          {/* Emoji picker popover */}
                          <Popover
                            open={Boolean(emojiAnchorEl) && emojiMsgId === msg.id}
                            anchorEl={emojiAnchorEl}
                            onClose={handlePopoverClose}
                            anchorOrigin={pickerOrigin.anchorOrigin}
                            transformOrigin={pickerOrigin.transformOrigin}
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
                                  addReaction(msg.id, emoji.native, currentUser);
                                  handlePopoverClose();
                                }}
                                theme="light"
                                previewPosition="none"
                              />
                            </Box>
                          </Popover>
                        </Box>

                        {/* Reply section */}
                        <Box 
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', px: 1 }}
                          onClick={() => handleReplyClick(msg)}
                        >
                          <ReplyOutlinedIcon fontSize="small" sx={{ color: '#e0e0e0' }} />
                          <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: '#e0e0e0' }}></Typography>
                        </Box>

                        {/* More menu - for all messages */}
                        <IconButton 
                          size="small" 
                          sx={{ color: '#e0e0e0' }}
                          onClick={(e) => handleMenuClick(e, msg.id)}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>

                        {/* Menu */}
                        <Menu
                          anchorEl={menuAnchorEl}
                          open={Boolean(menuAnchorEl) && menuMsgId === msg.id}
                          onClose={handleMenuClose}
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                          }}
                          transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                          }}
                          slotProps={{
                            paper: {
                              sx: {
                                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                borderRadius: '8px',
                                minWidth: '120px',
                                '& .MuiMenuItem-root': {
                                  py: 1,
                                  px: 2,
                                  fontSize: '0.875rem',
                                }
                              }
                            }
                          }}
                        >
                          {msg.isCurrentUser && (
                            <MenuItem onClick={() => handleEditClick(msg)}>
                              <EditIcon sx={{ mr: 1, fontSize: '1.1rem' }} />
                              Edit
                            </MenuItem>
                          )}
                          <MenuItem onClick={() => handleDeleteForMe(msg)}>
                            <DeleteIcon sx={{ mr: 1, fontSize: '1.1rem', color: '#d32f2f' }} />
                            Delete for me
                          </MenuItem>
                          {msg.isCurrentUser && (
                            <MenuItem onClick={() => handleDeleteForEveryone(msg)}>
                              <DeleteIcon sx={{ mr: 1, fontSize: '1.1rem', color: '#d32f2f' }} />
                              Delete for everyone
                            </MenuItem>
                          )}
                          <MenuItem onClick={() => handleReport(msg)}>
                            <Report sx={{ mr: 1, fontSize: '1.1rem', color: '#ff9800' }} />
                            Report
                          </MenuItem>
                        </Menu>
                      </Box>
                    )}
                  </Box>

                  {/* Message Content Section */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    
                    {/* Reply Preview */}
                    {msg.replyTo && (
                      <Box 
                        sx={{ 
                          p: 1.5,
                          bgcolor: 'rgba(76, 6, 76, 0.05)',
                          borderRadius: 1.5,
                          borderLeft: '3px solid #4c064c',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s ease',
                          '&:hover': {
                            bgcolor: 'rgba(76, 6, 76, 0.1)',
                          }
                        }}
                        onClick={() => {
                          if (msg.replyTo) {
                            try {
                              const targetMessage = document.getElementById(`message-${msg.replyTo.id}`);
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
                          }
                        }}
                      >
                        <Typography sx={{ 
                          fontSize: '0.75rem', 
                          color: '#4c064c', 
                          fontWeight: 600,
                          mb: 0.5
                        }}>
                          Replying to {msg.replyTo.user}
                        </Typography>
                        <SafeHtmlContent 
                          html={msg.replyTo.html}
                          sx={{ 
                            fontSize: '0.8rem', 
                            color: '#666', 
                            fontStyle: 'italic',
                            lineHeight: 1.3
                          }}
                        />
                      </Box>
                    )}

                    {/* Main Message Content */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <SafeHtmlContent 
                        html={msg.html}
                        sx={{
                          color: '#fff',
                          fontSize: '15px',
                          lineHeight: '1.46668',
                          fontWeight: 400,
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
                          letterSpacing: '-0.025em',
                        }}
                      />
                      
                      {/* Edited Indicator */}
                      {msg.edited && (
                        <Box sx={{ 
                          display: 'flex', 
                          justifyContent: 'flex-end',
                        }}>
                          <Typography 
                            sx={{ 
                              fontSize: '0.65rem', 
                              color: '#888', 
                              fontStyle: 'italic',
                            }}
                          >
                            Edited
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {/* File Attachments */}
                    {msg.files && msg.files.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Box sx={{ 
                          display: 'flex', 
                          flexWrap: 'wrap', 
                          gap: 1,
                          overflowX: 'auto',
                          pb: 0.5,
                        }}>
                          {msg.files.map((file: any) => {
                            const getFileIcon = () => {
                              if (file.type.startsWith('image/')) return <ImageIcon />;
                              if (file.type.startsWith('video/')) return <VideoFile />;
                              if (file.type === 'application/pdf') return <PictureAsPdf />;
                              if (file.type.includes('document') || file.type.includes('text')) return <Description />;
                              return <InsertDriveFile />;
                            };

                            const formatFileSize = (bytes: number) => {
                              if (bytes === 0) return '0 Bytes';
                              const k = 1024;
                              const sizes = ['Bytes', 'KB', 'MB', 'GB'];
                              const i = Math.floor(Math.log(bytes) / Math.log(k));
                              return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
                            };

                            const handleFileClick = () => {
                              if (file.url) {
                                window.open(file.url, '_blank');
                              }
                            };

                            return (
                              <Tooltip
                                key={file.id}
                                title={`${file.name} (${formatFileSize(file.size)})`}
                                placement="top"
                                arrow
                              >
                                <Box 
                                  onClick={handleFileClick}
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    bgcolor: '#2a2a2a',
                                    borderRadius: 1,
                                    px: 1,
                                    py: 0.5,
                                    border: '1px solid #444',
                                    cursor: 'pointer',
                                    '&:hover': {
                                      bgcolor: '#333',
                                    },
                                    minWidth: 120,
                                    maxWidth: 200,
                                  }}
                                >
                                  {getFileIcon()}
                                  <Typography sx={{ 
                                    fontSize: '0.75rem',
                                    fontWeight: 500,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    flex: 1,
                                    color: '#e0e0e0'
                                  }}>
                                    {file.name.length > 20 
                                      ? file.name.substring(0, 17) + '...' 
                                      : file.name
                                    }
                                  </Typography>
                                  <Download fontSize="small" sx={{ color: '#888' }} />
                                </Box>
                              </Tooltip>
                            );
                          })}
                        </Box>
                      </Box>
                    )}

                    {/* Reactions Section */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <Box sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1,
                        mt: 0.5,
                        maxWidth: { xs: '90vw', sm: 350, md: 400 },
                      }}>
                        {msg.reactions.map((r: any) => {
                          const hasUserReacted = r.users.includes(currentUser);
                          const userList = r.users
                            .map((user: string) => user === currentUser ? 'You' : user)
                            .sort((a: string, b: string) => {
                              if (a === 'You') return -1;
                              if (b === 'You') return 1;
                              return 0;
                            });
                          const tooltipText = userList.join(', ');
                          
                          return (
                            <Tooltip 
                              key={r.emoji}
                              title={tooltipText}
                              placement="top"
                              arrow
                              open={tooltipOpen === `${msg.id}-${r.emoji}`}
                              onMouseEnter={() => {
                                if (tooltipTimeout) {
                                  clearTimeout(tooltipTimeout);
                                  setTooltipTimeout(null);
                                }
                                setTooltipOpen(`${msg.id}-${r.emoji}`);
                              }}
                              onMouseLeave={() => {
                                const timeout = setTimeout(() => {
                                  setTooltipOpen(null);
                                }, 100);
                                setTooltipTimeout(timeout);
                              }}
                              slotProps={{
                                popper: {
                                  modifiers: [
                                    {
                                      name: 'preventOverflow',
                                      enabled: true,
                                      options: {
                                        altAxis: true,
                                        tether: false,
                                        rootBoundary: 'viewport',
                                      },
                                    },
                                    {
                                      name: 'flip',
                                      enabled: true,
                                      options: {
                                        fallbackPlacements: ['bottom', 'left', 'right'],
                                      },
                                    },
                                  ],
                                },
                                tooltip: {
                                  sx: {
                                    bgcolor: 'rgba(0, 0, 0, 0.87)',
                                    color: '#fff',
                                    fontSize: { xs: '0.75rem', sm: '0.8rem' },
                                    maxWidth: { xs: '200px', sm: '250px', md: '300px' },
                                    wordBreak: 'break-word',
                                    textAlign: 'center',
                                    p: { xs: 1, sm: 1.5 },
                                    '& .MuiTooltip-arrow': {
                                      color: 'rgba(0, 0, 0, 0.87)',
                                    },
                                  },
                                },
                              }}
                            >
                              <Box 
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  px: 0.8,
                                  py: 0.3,
                                  bgcolor: '#2c2c2c',
                                  borderRadius: 3,
                                  fontWeight: 600,
                                  fontSize: '0.9rem',
                                  color: '#fff',
                                  boxShadow: 0,
                                  mb: 0.5,
                                  cursor: 'pointer',
                                  userSelect: 'none',
                                  transition: 'background-color 0.2s ease',
                                  '&:hover': {
                                    bgcolor: '#3c3c3c',
                                  }
                                }}
                                onClick={() => {
                                  if (hasUserReacted) {
                                    removeReaction(msg.id, r.emoji, currentUser);
                                  } else {
                                    addReaction(msg.id, r.emoji, currentUser);
                                  }
                                }}
                              >
                                <span style={{ marginRight: 4, opacity: 1 }}>{r.emoji}</span>
                                <span style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 1 }}>{r.users.length}</span>
                              </Box>
                            </Tooltip>
                          );
                        })}
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      ))}
      
      {/* Typing indicator */}
      {isTyping && (
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, px: 3 }}>
          <Paper sx={{ 
            px: 2, 
            py: 1, 
            bgcolor: '#faf6fa', 
            borderRadius: 2, 
            boxShadow: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Box sx={{ 
                width: 6, 
                height: 6, 
                borderRadius: '50%', 
                bgcolor: '#c1c1c1',
                animation: 'typing 1.4s infinite ease-in-out',
                '&:nth-of-type(1)': { animationDelay: '0s' },
                '&:nth-of-type(2)': { animationDelay: '0.2s' },
                '&:nth-of-type(3)': { animationDelay: '0.4s' },
              }} />
              <Box sx={{ 
                width: 6, 
                height: 6, 
                borderRadius: '50%', 
                bgcolor: '#c1c1c1',
                animation: 'typing 1.4s infinite ease-in-out',
                '&:nth-of-type(1)': { animationDelay: '0s' },
                '&:nth-of-type(2)': { animationDelay: '0.2s' },
                '&:nth-of-type(3)': { animationDelay: '0.4s' },
              }} />
              <Box sx={{ 
                width: 6, 
                height: 6, 
                borderRadius: '50%', 
                bgcolor: '#c1c1c1',
                animation: 'typing 1.4s infinite ease-in-out',
                '&:nth-of-type(1)': { animationDelay: '0s' },
                '&:nth-of-type(2)': { animationDelay: '0.2s' },
                '&:nth-of-type(3)': { animationDelay: '0.4s' },
              }} />
            </Box>
            <Typography sx={{ fontSize: '0.75rem', color: '#888' }}>
              Bot is typing...
            </Typography>
          </Paper>
        </Box>
      )}
      
      {/* Scroll to bottom anchor */}
      <div ref={messagesEndRef} />
      
      {/* Custom CSS for links */}
      <style jsx global>{`
        .chat-link {
          color: #0366d6;
          text-decoration: none;
          cursor: pointer;
          transition: color 0.2s ease;
        }
        
        .chat-link:hover {
          color: #0256cc;
          text-decoration: underline;
        }
        
        .chat-link:visited {
          color: #0366d6;
        }
        
        .chat-link:active {
          color: #0256cc;
        }
      `}</style>
      
      {/* TODO: ReportModal component doesn't exist in the project yet - uncomment when implemented */}
      {/* <ReportModal
        open={reportModalOpen}
        onClose={handleReportModalClose}
        onSubmit={handleReportSubmit}
        messageId={reportingMessage?.id}
      /> */}
    </Box>
  );
};

export default ChatMessages; 