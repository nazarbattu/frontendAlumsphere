import { createTheme } from '@mui/material/styles';

// Create custom theme matching your CSS variables
export const muiTheme = createTheme({
  palette: {
    primary: {
      main: '#330536', // --primary - Use for navbar, toolbar, titles
    },
    secondary: {
      main: '#ad5db9', // --accent - Sidebar, secondary buttons
    },
    text: {
      primary: '#1a1a1a', // --text-primary - Nearly black for best contrast on light bg
      secondary: '#ad5db9', // --accent - For secondary text
    },
    background: {
      default: '#f0f0f0', // --background - Clean and readable
      paper: '#ffffff',   // White for cards and surfaces
    },
    action: {
      hover: '#9330a1', // --hover - Slightly darker variant of accent
      disabled: '#aaaaaa', // --disabled - For muted text or buttons
    },
    success: {
      main: '#32a852', // --success - Optional green for alerts etc.
    },
    error: {
      main: '#d14545', // --error - Optional red for errors
    },
    divider: '#d0d0d0', // --border - For subtle input borders, card outlines
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          boxShadow: '0 3px 6px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.23)',
          transition: 'all 0.3s ease-in-out',
          border: '1px solid #d0d0d0',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          textTransform: 'none',
          fontWeight: 500,
          transition: 'all 0.15s ease-in-out',
        },
      },
    },
    // Consistent TextField styling
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
            '&:hover fieldset': {
              borderColor: '#330536',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#330536',
            },
            '&.Mui-disabled': {
              backgroundColor: '#f0f0f0',
              '& fieldset': {
                borderColor: '#d0d0d0',
              },
            },
          },
          '& .MuiInputLabel-root': {
            color: '#666666',
            '&.Mui-focused': {
              color: '#330536',
            },
            '& .MuiFormLabel-asterisk': {
              color: '#330536',
            },
            '&.Mui-disabled': {
              color: '#aaaaaa',
            },
          },
          '& .MuiInputBase-input': {
            '&::placeholder': {
              color: '#999999',
              opacity: 1,
            },
          },
        },
      },
    },
    // Consistent Select styling
    MuiSelect: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
            '&:hover fieldset': {
              borderColor: '#330536',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#330536',
            },
          },
        },
      },
    },
    // Consistent InputLabel styling
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: '#666666',
          '&.Mui-focused': {
            color: '#330536',
          },
          '& .MuiFormLabel-asterisk': {
            color: '#330536',
          },
        },
      },
    },
    // Consistent FormControl styling
    MuiFormControl: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
            '&:hover fieldset': {
              borderColor: '#330536',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#330536',
            },
          },
        },
      },
    },
    // Consistent Autocomplete styling
    MuiAutocomplete: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
            '&:hover fieldset': {
              borderColor: '#330536',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#330536',
            },
          },
          '& .MuiInputLabel-root': {
            color: '#666666',
            '&.Mui-focused': {
              color: '#330536',
            },
            '& .MuiFormLabel-asterisk': {
              color: '#330536',
            },
          },
        },
      },
    },
    // Consistent Radio styling
    MuiRadio: {
      styleOverrides: {
        root: {
          color: '#330536',
          '&.Mui-checked': {
            color: '#330536',
          },
        },
      },
    },
  },
}); 