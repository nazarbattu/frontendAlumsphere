import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import Strike from '@tiptap/extension-strike';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import { Box, IconButton, Tooltip, Popover, Button, LinearProgress, Typography, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import {
  FormatBold,
  FormatItalic,
  FormatStrikethrough,
  Link as LinkIcon,
  FormatListBulleted,
  FormatListNumbered,
  AttachFile,
  EmojiEmotions,
  Send,
  Close,
  InsertDriveFile,
  Image as ImageIcon,
  VideoFile,
  PictureAsPdf,
  Description
} from '@mui/icons-material';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

interface TipTapChatInputProps {
  onSend: (html: string, files?: File[]) => void;
}

interface UploadedFile {
  file: File;
  preview: string;
  progress: number;
  id: string;
}

const TipTapChatInput: React.FC<TipTapChatInputProps> = ({ onSend }) => {
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [emojiPickerAnchor, setEmojiPickerAnchor] = useState<HTMLElement | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
        listItem: false,
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'chat-image',
        },
      }),
      Placeholder.configure({
        placeholder: 'Type your message... (Enter to send, Shift+Enter for new line)',
      }),
      Underline,
      Strike,
      BulletList,
      OrderedList,
      ListItem,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'chat-link',
        },
      }),
    ],
    editorProps: {
      attributes: {
        class: 'chat-editor',
      },
    },
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      // Handle content updates if needed
    },
  });

  // Handle paste events to prevent unwanted line breaks
  useEffect(() => {
    if (!editor) return;

    const handlePaste = (event: ClipboardEvent) => {
      const clipboardData = event.clipboardData;
      if (!clipboardData) return;

      const text = clipboardData.getData('text/plain');
      if (text) {
        // Always prevent default and handle manually
        event.preventDefault();
        
        // Clean the text to remove extra whitespace and line breaks
        const cleanText = text.replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\r/g, ' ').replace(/\s+/g, ' ');
        
        // Insert the cleaned text at cursor position
        editor.chain().focus().insertContent(cleanText).run();
      }
    };

    const editorElement = editor.view.dom;
    editorElement.addEventListener('paste', handlePaste);

    return () => {
      editorElement.removeEventListener('paste', handlePaste);
    };
  }, [editor]);

  const handleSend = useCallback(() => {
    if (!editor) return;
    
    const html = editor.getHTML();
    if (canSend) {
      const files = uploadedFiles.map(uf => uf.file);
      onSend(html, files.length > 0 ? files : undefined);
      
      // Clear editor and files
      editor.commands.clearContent();
      setUploadedFiles([]);
    }
  }, [editor, uploadedFiles, onSend]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Check if any files are still uploading
    const hasUploadingFiles = uploadedFiles.some(uf => uf.progress < 100);
    
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!hasUploadingFiles) {
        handleSend();
      }
    }
    
    // Handle Ctrl+V paste
    if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
      event.preventDefault();
      
      // Get clipboard data
      navigator.clipboard.readText().then(text => {
        if (text && editor) {
          // Clean the text to remove extra whitespace and line breaks
          const cleanText = text.replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\r/g, ' ').replace(/\s+/g, ' ');
          
          // Insert the cleaned text at cursor position
          editor.chain().focus().insertContent(cleanText).run();
        }
      }).catch(err => {
        console.warn('Failed to read clipboard:', err);
        // Fallback to default paste behavior
      });
    }
    
    // Keyboard shortcuts
    if (event.ctrlKey || event.metaKey) {
      switch (event.key.toLowerCase()) {
        case 'e':
          event.preventDefault();
          setEmojiPickerOpen(true);
          break;
        case 'u':
          event.preventDefault();
          fileInputRef.current?.click();
          break;
      }
    }
  }, [handleSend, uploadedFiles, editor]);

  const addLink = useCallback(() => {
    if (!editor) return;
    
    // Check if text is selected
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    
    if (!selectedText.trim()) {
      // If no text is selected, don't open dialog
      return;
    }
    
    setLinkUrl('');
    setLinkDialogOpen(true);
  }, [editor]);

  const handleLinkSubmit = useCallback(() => {
    if (!editor || !linkUrl.trim()) return;
    
    // Get the selected text and its position
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    
    // Apply the link using the proper TipTap setLink command
    editor.chain()
      .focus()
      .setLink({ href: linkUrl })
      .run();
    
    // Move the cursor after the link and remove the link mark from that point onward
    setTimeout(() => {
      editor
        .chain()
        .setTextSelection(to)
        .unsetMark('link') // This is crucial - removes link mark from cursor position
        .run();
    }, 10);
    
    setLinkDialogOpen(false);
    setLinkUrl('');
  }, [editor, linkUrl]);

  const handleLinkCancel = useCallback(() => {
    setLinkDialogOpen(false);
    setLinkUrl('');
  }, []);

  const addEmoji = useCallback((emoji: any) => {
    if (!editor) return;
    
    editor.chain().focus().insertContent(emoji.native).run();
    setEmojiPickerOpen(false);
  }, [editor]);

  const handleFileUpload = useCallback((files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      const fileId = Math.random().toString(36).substr(2, 9);
      
      // Create preview for images
      let preview = '';
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadedFiles(prev => 
            prev.map(uf => 
              uf.id === fileId 
                ? { ...uf, preview: e.target?.result as string }
                : uf
            )
          );
        };
        reader.readAsDataURL(file);
      }

      // Initialize file with 0 progress
      const newFile: UploadedFile = {
        file,
        preview,
        progress: 0,
        id: fileId,
      };

      setUploadedFiles(prev => [...prev, newFile]);

      // Simulate upload progress (more realistic)
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5; // Random increment between 5-20%
        
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
        }
        
        setUploadedFiles(prev => 
          prev.map(uf => 
            uf.id === fileId 
              ? { ...uf, progress }
              : uf
          )
        );
      }, 200); // Update every 200ms for smoother progress
    });
  }, []);

  const removeFile = useCallback((fileId: string) => {
    setUploadedFiles(prev => prev.filter(uf => uf.id !== fileId));
  }, []);

  const getFileIcon = (file: File) => {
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

  // Check if any files are still uploading
  const hasUploadingFiles = uploadedFiles.some(uf => uf.progress < 100);
  const canSend = !hasUploadingFiles && ((editor && editor.getText().trim() !== '') || uploadedFiles.length > 0);

  if (!editor) {
    return null;
  }

  return (
    <Box sx={{
      borderTop: '1px solid #eee',
      bgcolor: '#faf6fa',
      boxShadow: '0 2px 12px 0 rgba(76,6,76,0.06)',
      borderRadius: 3,
      transition: 'box-shadow 0.2s',
      width: '100%',
    }}>
      {/* Top Panel - Toolbar */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        px: 2,
        py: 1,
        borderBottom: '1px solid #eee',
        bgcolor: '#fff',
        borderRadius: '12px 12px 0 0',
      }}>
        <Tooltip title="Bold (Ctrl+B)">
          <IconButton
            size="small"
            onClick={() => editor.chain().focus().toggleBold().run()}
            sx={{
              color: editor.isActive('bold') ? '#4c064c' : '#666',
              '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.1)' },
            }}
          >
            <FormatBold fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Italic (Ctrl+I)">
          <IconButton
            size="small"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            sx={{
              color: editor.isActive('italic') ? '#4c064c' : '#666',
              '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.1)' },
            }}
          >
            <FormatItalic fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Strike Through (Ctrl+Shift+X)">
          <IconButton
            size="small"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            sx={{
              color: editor.isActive('strike') ? '#4c064c' : '#666',
              '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.1)' },
            }}
          >
            <FormatStrikethrough fontSize="small" />
          </IconButton>
        </Tooltip>

        <Box sx={{ width: '1px', height: 20, bgcolor: '#ddd', mx: 1 }} />

        <Tooltip title="Add Link (Ctrl+K)">
          <IconButton
            size="small"
            onClick={addLink}
            sx={{
              color: editor.isActive('link') ? '#4c064c' : '#666',
              '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.1)' },
            }}
          >
            <LinkIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Bulleted List (Ctrl+Shift+8)">
          <IconButton
            size="small"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            sx={{
              color: editor.isActive('bulletList') ? '#4c064c' : '#666',
              '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.1)' },
            }}
          >
            <FormatListBulleted fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Numbered List (Ctrl+Shift+7)">
          <IconButton
            size="small"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            sx={{
              color: editor.isActive('orderedList') ? '#4c064c' : '#666',
              '&:hover': { bgcolor: 'rgba(76, 6, 76, 0.1)' },
            }}
          >
            <FormatListNumbered fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Middle Panel - Editor */}
      <Box sx={{
        px: 2,
        py: 1,
        minHeight: '80px',
        maxHeight: '200px',
        overflow: 'hidden',
      }}>
        <EditorContent 
          editor={editor} 
          onKeyDown={handleKeyDown}
          style={{
            outline: 'none',
            border: 'none',
            fontSize: '14px',
            lineHeight: '1.5',
            wordWrap: 'break-word',
            maxHeight: '180px',
            overflowY: 'auto',
          }}
        />
      </Box>

      {/* Bottom Panel - File Uploads, Emoji, Send */}
      <Box sx={{
        px: 2,
        py: 1,
        borderTop: '1px solid #eee',
        bgcolor: '#fff',
        borderRadius: '0 0 12px 12px',
      }}>
        {/* File Uploads */}
        {uploadedFiles.length > 0 && (
          <Box sx={{ mb: 1 }}>
            <Box sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              maxHeight: '120px',
              overflowY: 'auto',
              overflowX: 'hidden',
              pb: 1,
              '&::-webkit-scrollbar': {
                width: 6,
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
                borderRadius: 3,
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#c1c1c1',
                borderRadius: 3,
              },
              '&::-webkit-scrollbar-thumb:hover': {
                background: '#a8a8a8',
              },
            }}>
              {uploadedFiles.map((uploadedFile) => (
                <Box key={uploadedFile.id} sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0.5,
                  p: 1.5,
                  width: 100,
                  bgcolor: '#f8f9fa',
                  borderRadius: 2,
                  border: '1px solid #e9ecef',
                  position: 'relative',
                  flexShrink: 0,
                }}>
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    bgcolor: '#fff',
                    borderRadius: 1,
                    border: '1px solid #dee2e6',
                  }}>
                    {getFileIcon(uploadedFile.file)}
                  </Box>
                  
                  <Typography variant="caption" sx={{ 
                    textAlign: 'center',
                    fontWeight: 500,
                    fontSize: '0.7rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '100%',
                    color: '#495057',
                  }}>
                    {uploadedFile.file.name.length > 15 
                      ? uploadedFile.file.name.substring(0, 12) + '...' 
                      : uploadedFile.file.name
                    }
                  </Typography>
                  
                  <Typography variant="caption" sx={{ 
                    color: '#6c757d',
                    fontSize: '0.65rem',
                  }}>
                    {formatFileSize(uploadedFile.file.size)}
                  </Typography>
                  
                  {uploadedFile.progress < 100 && (
                    <LinearProgress 
                      variant="determinate" 
                      value={uploadedFile.progress} 
                      sx={{ 
                        width: '100%', 
                        height: 2,
                        borderRadius: 1,
                      }}
                    />
                  )}
                  
                  <IconButton
                    size="small"
                    onClick={() => removeFile(uploadedFile.id)}
                    sx={{ 
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      width: 18,
                      height: 18,
                      bgcolor: 'rgba(0, 0, 0, 0.6)',
                      border: 'none',
                      color: '#ffffff',
                      '&:hover': {
                        bgcolor: 'rgba(0, 0, 0, 0.8)',
                        color: '#ffffff',
                      },
                      '& .MuiSvgIcon-root': {
                        fontSize: '12px',
                      },
                    }}
                  >
                    <Close />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Bottom Controls */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title="Attach File (Ctrl+U)">
              <IconButton
                size="small"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  color: '#666',
                  '&:hover': { color: '#4c064c' },
                }}
              >
                <AttachFile fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Emoji Picker (Ctrl+E)">
              <IconButton
                size="small"
                onClick={(e) => {
                  setEmojiPickerAnchor(e.currentTarget);
                  setEmojiPickerOpen(true);
                }}
                sx={{
                  color: '#666',
                  '&:hover': { color: '#4c064c' },
                }}
              >
                <EmojiEmotions fontSize="small" />
              </IconButton>
            </Tooltip>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="*/*"
              style={{ display: 'none' }}
              onChange={(e) => handleFileUpload(e.target.files)}
            />
          </Box>

          <Tooltip title="Send Message (Enter)">
            <IconButton
              size="small"
              onClick={handleSend}
              disabled={!canSend}
              sx={{
                color: canSend ? '#4c064c' : '#ccc',
                bgcolor: canSend ? 'rgba(76, 6, 76, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  bgcolor: canSend ? 'rgba(76, 6, 76, 0.2)' : 'rgba(0, 0, 0, 0.05)'
                },
                '&:disabled': {
                  cursor: 'not-allowed',
                },
              }}
            >
              <Send fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Emoji Picker Popover */}
      <Popover
        open={emojiPickerOpen}
        anchorEl={emojiPickerAnchor}
        onClose={() => setEmojiPickerOpen(false)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Picker
          data={data}
          onEmojiSelect={addEmoji}
          theme="light"
          set="native"
          previewPosition="none"
          skinTonePosition="none"
        />
      </Popover>

      {/* Link Dialog */}
      <Dialog 
        open={linkDialogOpen} 
        onClose={handleLinkCancel}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            overflow: 'visible',
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 1, 
          color: '#4c064c',
          fontWeight: 600,
          fontSize: '1.1rem',
        }}>
          Add Link to Selected Text
        </DialogTitle>
        <DialogContent sx={{ pt: 4, pb: 2, overflow: 'visible' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="URL"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              variant="outlined"
              size="small"
              fullWidth
              required
              sx={{
                mt: 1,
                '& .MuiOutlinedInput-root': {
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
                '& .MuiInputLabel-root': {
                  fontSize: '0.875rem',
                  '&.Mui-focused': {
                    color: '#4c064c',
                  },
                },
                '& .MuiInputLabel-shrink': {
                  transform: 'translate(14px, -9px) scale(0.75)',
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button 
            onClick={handleLinkCancel}
            variant="outlined"
            sx={{
              borderColor: '#ddd',
              color: '#666',
              '&:hover': {
                borderColor: '#4c064c',
                color: '#4c064c',
              },
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleLinkSubmit}
            variant="contained"
            disabled={!linkUrl.trim()}
            sx={{
              bgcolor: '#4c064c',
              color: 'white',
              '&:hover': {
                bgcolor: '#3a054a',
              },
              '&:disabled': {
                bgcolor: '#ccc',
                color: '#666',
              },
            }}
          >
            Add Link
          </Button>
        </DialogActions>
      </Dialog>

      {/* Custom CSS for the editor */}
      <style jsx global>{`
        .chat-editor {
          outline: none;
          border: none;
          font-family: inherit;
          font-size: 14px;
          line-height: 1.5;
          word-wrap: break-word;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        
        .chat-editor p {
          margin: 0;
          padding: 0;
          word-wrap: break-word;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        
        .chat-editor ul,
        .chat-editor ol {
          margin: 0;
          padding-left: 20px;
          word-wrap: break-word;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        
        .chat-link {
          color: #0366d6;
          text-decoration: none;
          word-wrap: break-word;
          word-break: break-word;
          overflow-wrap: break-word;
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
        
        .chat-image {
          max-width: 100%;
          height: auto;
        }
        
        .ProseMirror {
          outline: none;
          border: none;
          min-height: 60px;
          max-height: 120px;
          overflow-y: auto;
          word-wrap: break-word;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        
        .ProseMirror p {
          word-wrap: break-word;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        
        .ProseMirror p.is-editor-empty:first-child::before {
          color: #adb5bd;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}</style>
    </Box>
  );
};

export default TipTapChatInput; 