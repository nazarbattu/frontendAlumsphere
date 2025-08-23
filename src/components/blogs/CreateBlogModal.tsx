'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  Alert,
  LinearProgress,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Close as CloseIcon
} from '@mui/icons-material';
import { CreateFeedRequest } from '../../features/Blogs/BlogTypes';

interface CreateBlogModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (blogData: CreateFeedRequest) => void;
  currentUser: { name: string; avatar?: string };
  isLoading?: boolean;
}

export default function CreateBlogModal({
  open,
  onClose,
  onSubmit,
  currentUser,
  isLoading = false
}: CreateBlogModalProps) {
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<'college' | 'public' | 'private'>('college');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleClose = () => {
    if (!isLoading) {
      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setContent('');
    setVisibility('college');
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!content.trim()) {
      newErrors.content = 'Content is required';
    } else if (content.length < 10) {
      newErrors.content = 'Content must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const blogData: CreateFeedRequest = {
      content: content.trim(),
      media: [], // No media for now as requested
      visibility: visibility
    };

    onSubmit(blogData);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          maxHeight: '90vh',
          borderRadius: '16px',
          bgcolor: '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{ 
        m: 0, 
        p: 3, 
        pb: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #e1e8ed'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={currentUser.avatar}
            sx={{ 
              width: 48, 
              height: 48, 
              bgcolor: '#1da1f2',
              color: '#fff',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}
          >
            {currentUser.name[0]}
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f1419' }}>
              Create New Post
            </Typography>
            <Typography variant="caption" sx={{ color: '#536471' }}>
              Share your thoughts with the alumni community
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={handleClose}
          disabled={isLoading}
          sx={{ 
            color: '#536471',
            '&:hover': { bgcolor: 'rgba(29, 155, 240, 0.1)' }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        {isLoading && <LinearProgress sx={{ color: '#1d9bf0' }} />}

        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {/* Content Input */}
          <Box sx={{ p: 3, pb: 2 }}>
            <TextField
              value={content}
              onChange={(e) => setContent(e.target.value)}
              fullWidth
              multiline
              rows={6}
              error={!!errors.content}
              helperText={errors.content}
              placeholder="What's happening?"
              disabled={isLoading}
              variant="standard"
              InputProps={{
                disableUnderline: true,
                sx: {
                  fontSize: '1.1rem',
                  color: '#0f1419',
                  '&::placeholder': {
                    color: '#536471',
                    opacity: 1
                  }
                }
              }}
            />
          </Box>

          {/* Visibility Selection */}
          <Box sx={{ px: 3, pb: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Post Visibility</InputLabel>
              <Select
                value={visibility}
                label="Post Visibility"
                onChange={(e) => setVisibility(e.target.value as 'college' | 'public' | 'private')}
                disabled={isLoading}
              >
                <MenuItem value="college">College Alumni Only</MenuItem>
                <MenuItem value="public">Public</MenuItem>
                <MenuItem value="private">Private</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2, borderTop: '1px solid #e1e8ed' }}>
        <Button
          onClick={handleClose}
          disabled={isLoading}
          sx={{ 
            color: '#536471',
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isLoading || !content.trim()}
          sx={{
            bgcolor: '#1d9bf0',
            color: '#ffffff',
            borderRadius: '25px',
            px: 3,
            py: 1,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              bgcolor: '#1a8cd8'
            },
            '&:disabled': { 
              bgcolor: '#bdc5cc',
              color: '#536471'
            }
          }}
        >
          {isLoading ? 'Posting...' : 'Post'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
