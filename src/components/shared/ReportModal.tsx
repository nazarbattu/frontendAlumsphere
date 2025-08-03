'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography
} from '@mui/material';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (issueType: string, description: string) => void;
  messageId?: string;
}

const ReportModal: React.FC<ReportModalProps> = ({ 
  open, 
  onClose, 
  onSubmit, 
  messageId 
}) => {
  const [issueType, setIssueType] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!issueType || !description.trim()) {
      alert('Please fill in all fields');
      return;
    }
    onSubmit(issueType, description);
    // Reset form
    setIssueType('');
    setDescription('');
  };

  const handleClose = () => {
    setIssueType('');
    setDescription('');
    onClose();
  };

  const issueTypes = [
    { value: 'spam', label: 'Spam or Misleading' },
    { value: 'inappropriate', label: 'Inappropriate Content' },
    { value: 'fake', label: 'Fake Job Posting' },
    { value: 'harassment', label: 'Harassment' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ 
        background: '#f7f2fa', 
        borderBottom: '1px solid #e0e0e0',
        fontWeight: 700 
      }}>
        Report Issue
      </DialogTitle>
      <DialogContent sx={{ paddingTop: '24px !important' }}>
        <Box sx={{ mb: 3 }}>
          <FormControl fullWidth required>
            <InputLabel>Issue Type</InputLabel>
            <Select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              label="Issue Type"
            >
              {issueTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Description"
            placeholder="Please describe the issue in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </Box>
        <Typography variant="body2" sx={{ color: '#666', fontSize: '0.8rem' }}>
          Your report will be reviewed by our team. We take all reports seriously and will investigate accordingly.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={handleClose} sx={{ color: '#666' }}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit}
          variant="contained"
          sx={{ 
            background: '#d32f2f',
            '&:hover': { background: '#b71c1c' }
          }}
        >
          Submit Report
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReportModal; 