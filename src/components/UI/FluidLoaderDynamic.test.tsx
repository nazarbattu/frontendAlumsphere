'use client';

import React, { useState } from 'react';
import { Box, Button, Typography, Paper, Grid, Switch, FormControlLabel, Slider, Card, CardContent, Avatar } from '@mui/material';
import { Person, Work, School, LocationOn, Email, LinkedIn } from '@mui/icons-material';
import FluidLoaderDynamic from './FluidLoaderDynamic';

export default function FluidLoaderDynamicTest() {
  const [isVisible, setIsVisible] = useState(false);
  const [size, setSize] = useState(60);
  const [showOverlay, setShowOverlay] = useState(false);
  const [message, setMessage] = useState('Loading...');
  const [testMode, setTestMode] = useState<'basic' | 'modal' | 'container'>('basic');

  const handleToggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const handleSizeChange = (event: Event, newValue: number | number[]) => {
    setSize(newValue as number);
  };

  const handleMessageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(event.target.value);
  };

  const renderBasicTest = () => (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h4" sx={{ mb: 3, color: 'var(--primary)' }}>
        FluidLoaderDynamic Test
      </Typography>
      
      <Paper sx={{ p: 3, mb: 3, maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Controls
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6}>
            <Button 
              variant="contained" 
              onClick={handleToggleVisibility}
              sx={{ mb: 2, width: '100%' }}
            >
              {isVisible ? 'Hide Loader' : 'Show Loader'}
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={showOverlay}
                  onChange={(e) => setShowOverlay(e.target.checked)}
                />
              }
              label="Show Overlay"
            />
          </Grid>
        </Grid>

        <Box sx={{ mb: 3 }}>
          <Typography gutterBottom>Size: {size}px</Typography>
          <Slider
            value={size}
            onChange={handleSizeChange}
            min={20}
            max={200}
            step={10}
            marks
            valueLabelDisplay="auto"
          />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography gutterBottom>Message</Typography>
          <input
            type="text"
            value={message}
            onChange={handleMessageChange}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        </Box>
      </Paper>

      <Box sx={{ position: 'relative', height: '400px', border: '2px dashed #ccc', borderRadius: 2, backgroundColor: '#f8f9fa' }}>
        <Typography sx={{ p: 2, textAlign: 'center', color: '#666', borderBottom: '1px solid #eee' }}>
          Test Container (400px height) - Scroll to see content
        </Typography>
        
        <Box sx={{ p: 2, height: 'calc(100% - 60px)', overflow: 'auto' }}>
          <Typography variant="h6" sx={{ mb: 2, color: 'var(--primary)' }}>
            Sample Content for Overlay Testing
          </Typography>
          
          <Grid container spacing={2}>
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Grid item xs={12} sm={6} md={4} key={item}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                      Content Card {item}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      This is sample content to demonstrate how the overlay works when the loader is active.
                      The content should be visible behind the overlay when showOverlay is enabled.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
        
        <FluidLoaderDynamic
          isVisible={isVisible}
          size={size}
          showOverlay={showOverlay}
          message={message}
        />
      </Box>
    </Box>
  );

  const renderModalTest = () => (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h4" sx={{ mb: 3, color: 'var(--primary)' }}>
        Modal Test
      </Typography>
      
      <Paper sx={{ p: 3, mb: 3, maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Modal-like Container Test
        </Typography>
        
        <Button 
          variant="contained" 
          onClick={handleToggleVisibility}
          sx={{ mb: 2 }}
        >
          {isVisible ? 'Hide Modal Loader' : 'Show Modal Loader'}
        </Button>
        
        <FormControlLabel
          control={
            <Switch
              checked={showOverlay}
              onChange={(e) => setShowOverlay(e.target.checked)}
            />
          }
          label="Show Overlay"
        />
      </Paper>

      <Box sx={{ 
        position: 'relative', 
        height: '500px', 
        width: '80%', 
        mx: 'auto',
        border: '2px solid #333',
        borderRadius: 2,
        backgroundColor: '#f5f5f5',
        overflow: 'hidden'
      }}>
        <Box sx={{ p: 2, backgroundColor: '#333', color: 'white' }}>
          <Typography variant="h6">Modal Header</Typography>
        </Box>
        
        <Box sx={{ p: 3, height: 'calc(100% - 60px)', position: 'relative', overflow: 'auto' }}>
          <Typography sx={{ mb: 2 }}>
            This simulates a modal content area. The loader will appear over this content.
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'var(--primary)' }}>
              User Profile Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ mr: 2, bgcolor: 'var(--primary)' }}>
                        <Person />
                      </Avatar>
                      <Box>
                        <Typography variant="h6">John Doe</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Software Engineer
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Work sx={{ mr: 1, fontSize: 'small' }} />
                      <Typography variant="body2">Senior Developer at Tech Corp</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <School sx={{ mr: 1, fontSize: 'small' }} />
                      <Typography variant="body2">Computer Science, University of Technology</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationOn sx={{ mr: 1, fontSize: 'small' }} />
                      <Typography variant="body2">San Francisco, CA</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Contact Information
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Email sx={{ mr: 1, fontSize: 'small' }} />
                      <Typography variant="body2">john.doe@email.com</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LinkedIn sx={{ mr: 1, fontSize: 'small' }} />
                      <Typography variant="body2">linkedin.com/in/johndoe</Typography>
                    </Box>
                    
                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                      This content should be visible behind the overlay when the loader is active.
                      The overlay should provide a semi-transparent background that blurs the content.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
          
          <FluidLoaderDynamic
            isVisible={isVisible}
            size={80}
            showOverlay={showOverlay}
            message="Loading Modal Content..."
          />
        </Box>
      </Box>
    </Box>
  );

  const renderContainerTest = () => (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h4" sx={{ mb: 3, color: 'var(--primary)' }}>
        Container Test
      </Typography>
      
      <Paper sx={{ p: 3, mb: 3, maxWidth: 800, mx: 'auto' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Feature Container Test
        </Typography>
        
        <Button 
          variant="contained" 
          onClick={handleToggleVisibility}
          sx={{ mb: 2 }}
        >
          {isVisible ? 'Hide Container Loader' : 'Show Container Loader'}
        </Button>
        
        <FormControlLabel
          control={
            <Switch
              checked={showOverlay}
              onChange={(e) => setShowOverlay(e.target.checked)}
            />
          }
          label="Show Overlay"
        />
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Box sx={{ 
            position: 'relative', 
            height: '300px', 
            border: '2px solid #007acc',
            borderRadius: 2,
            backgroundColor: '#f0f8ff',
            overflow: 'hidden'
          }}>
            <Box sx={{ p: 2, backgroundColor: '#007acc', color: 'white' }}>
              <Typography variant="h6">Small Container</Typography>
            </Box>
            
            <Box sx={{ p: 2, height: 'calc(100% - 50px)', position: 'relative', overflow: 'auto' }}>
              <Typography sx={{ mb: 2 }}>
                Small feature container (300px height)
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  This container demonstrates how the loader appears in smaller feature areas.
                  The content should be visible behind the overlay when enabled.
                </Typography>
                
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 1,
                  fontSize: '0.875rem'
                }}>
                  <Box sx={{ p: 1, backgroundColor: 'rgba(0, 122, 204, 0.1)', borderRadius: 1 }}>
                    • Feature item 1
                  </Box>
                  <Box sx={{ p: 1, backgroundColor: 'rgba(0, 122, 204, 0.1)', borderRadius: 1 }}>
                    • Feature item 2
                  </Box>
                  <Box sx={{ p: 1, backgroundColor: 'rgba(0, 122, 204, 0.1)', borderRadius: 1 }}>
                    • Feature item 3
                  </Box>
                </Box>
              </Box>
              
              <FluidLoaderDynamic
                isVisible={isVisible}
                size={40}
                showOverlay={showOverlay}
                message="Loading..."
              />
            </Box>
          </Box>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Box sx={{ 
            position: 'relative', 
            height: '300px', 
            border: '2px solid #28a745',
            borderRadius: 2,
            backgroundColor: '#f8fff8',
            overflow: 'hidden'
          }}>
            <Box sx={{ p: 2, backgroundColor: '#28a745', color: 'white' }}>
              <Typography variant="h6">Medium Container</Typography>
            </Box>
            
            <Box sx={{ p: 2, height: 'calc(100% - 50px)', position: 'relative', overflow: 'auto' }}>
              <Typography sx={{ mb: 2 }}>
                Medium feature container (300px height)
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  This container shows the loader in a medium-sized feature area.
                  The overlay should provide proper contrast for the content.
                </Typography>
                
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 1,
                  fontSize: '0.875rem'
                }}>
                  <Box sx={{ p: 1, backgroundColor: 'rgba(40, 167, 69, 0.1)', borderRadius: 1 }}>
                    ✓ Process completed
                  </Box>
                  <Box sx={{ p: 1, backgroundColor: 'rgba(40, 167, 69, 0.1)', borderRadius: 1 }}>
                    ✓ Data validated
                  </Box>
                  <Box sx={{ p: 1, backgroundColor: 'rgba(40, 167, 69, 0.1)', borderRadius: 1 }}>
                    ✓ Ready for next step
                  </Box>
                </Box>
              </Box>
              
              <FluidLoaderDynamic
                isVisible={isVisible}
                size={60}
                showOverlay={showOverlay}
                message="Processing..."
              />
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#fafafa' }}>
      {/* Navigation */}
      <Box sx={{ 
        p: 2, 
        backgroundColor: 'white', 
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'center',
        gap: 2
      }}>
        <Button 
          variant={testMode === 'basic' ? 'contained' : 'outlined'}
          onClick={() => setTestMode('basic')}
        >
          Basic Test
        </Button>
        <Button 
          variant={testMode === 'modal' ? 'contained' : 'outlined'}
          onClick={() => setTestMode('modal')}
        >
          Modal Test
        </Button>
        <Button 
          variant={testMode === 'container' ? 'contained' : 'outlined'}
          onClick={() => setTestMode('container')}
        >
          Container Test
        </Button>
      </Box>

      {/* Test Content */}
      {testMode === 'basic' && renderBasicTest()}
      {testMode === 'modal' && renderModalTest()}
      {testMode === 'container' && renderContainerTest()}
    </Box>
  );
}
