'use client';

import React, { useState, useEffect } from 'react';
import { Box, TextField, Autocomplete, CircularProgress, Avatar } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';

// Client-side location search component
// Benefits: Direct API calls, better performance, reduced server load

interface Location {
  name: string;
  displayName: string;
  lat: string;
  lon: string;
  type: string;
  country?: string;
  state?: string;
  city?: string;
}

interface ParsedLocation {
  city: string;
  state: string;
  country: string;
  displayName: string;
}

interface LocationSearchProps {
  value: string;
  onChange: (value: string) => void;
  onLocationSelect?: (location: Location) => void;
  onParsedLocationSelect?: (parsedLocation: ParsedLocation) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
}

const LocationSearch: React.FC<LocationSearchProps> = ({ 
  value, 
  onChange, 
  onLocationSelect,
  onParsedLocationSelect,
  placeholder = "Type to search location...",
  label,
  required = false
}) => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  const searchLocations = async (query: string) => {
    
    if (!query || query.length < 2) {
      setLocations([]);
      return;
    }

    setLoading(true);
    
    try {
      // Use OpenStreetMap Nominatim API - Client-side direct call
      const apiUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`;
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'AlumSphere/1.0' // Required by Nominatim
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        const locationResults: Location[] = [];
        
        if (Array.isArray(data)) {
          data.forEach((item: any) => {
            if (item.display_name) {
              const location: Location = {
                name: item.display_name,
                displayName: item.display_name,
                lat: item.lat,
                lon: item.lon,
                type: item.type,
                country: item.address?.country,
                state: item.address?.state,
                city: item.address?.city || item.address?.town || item.address?.village
              };
              
              locationResults.push(location);
            }
          });
        }
        
        setLocations(locationResults);
        
      } else {
        // If API fails or returns no results, clear the list
        setLocations([]);
      }
      
    } catch (error) {
      console.warn('Location search API error:', error);
      // If API fails or returns no results, clear the list
      setLocations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    
    const timeoutId = setTimeout(() => {
      searchLocations(inputValue);
    }, 300);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [inputValue]);

  const handleLocationSelect = (location: Location | string) => {
    
    if (typeof location === 'string') {
      onChange(location);
      setInputValue(location);
    } else {
      // Extract city, state, country for display
      const city = location.city || '';
      const state = location.state || '';
      const country = location.country || '';
      
      // Create a clean display string
      let displayString = '';
      if (city && state && country) {
        displayString = `${city}, ${state}, ${country}`;
      } else if (city && country) {
        displayString = `${city}, ${country}`;
      } else if (state && country) {
        displayString = `${state}, ${country}`;
      } else if (country) {
        displayString = country;
      } else {
        displayString = location.displayName;
      }
      
      // For remote locations, keep it simple
      if (location.type === 'remote') {
        displayString = 'Remote';
      }
      
      onChange(displayString);
      setInputValue(displayString);
      
      // Call the original callback for jobs page compatibility
      if (onLocationSelect) {
        onLocationSelect(location);
      }
      
      // Call the new parsed location callback
      if (onParsedLocationSelect) {
        const parsedLocation: ParsedLocation = {
          city: city,
          state: state,
          country: country,
          displayName: displayString
        };
        onParsedLocationSelect(parsedLocation);
      }
    }
  };

  return (
    <Autocomplete
      freeSolo
      options={locations}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option;
        return option.displayName;
      }}
      inputValue={inputValue}
      onInputChange={(_, newInputValue) => {
        setInputValue(newInputValue);
        onChange(newInputValue);
      }}
      onChange={(_, newValue) => {
        handleLocationSelect(newValue || '');
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="outlined"
          required={required}
          label={label}
          placeholder={placeholder}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'transparent',
              borderRadius: '8px',
              fontSize: { xs: '0.9rem', sm: '1rem' },
              fontWeight: 500,
              '& fieldset': {
                borderColor: 'var(--border)',
                borderWidth: '1px',
              },
              '&:hover fieldset': {
                borderColor: 'var(--primary)',
              },
              '&.Mui-focused fieldset': {
                borderColor: 'var(--primary)',
                borderWidth: '1px',
              },
              '&.Mui-focused': {
                boxShadow: '0 0 0 2px rgba(51, 5, 54, 0.1)',
              },
            },
            '& .MuiInputLabel-root': {
              color: 'var(--text-primary)',
              fontSize: { xs: '0.9rem', sm: '1rem' },
              fontWeight: 500,
              '&.Mui-focused': {
                color: 'var(--primary)',
              },
            },
            '& .MuiInputBase-input': {
              color: 'var(--text-primary)',
              '&::placeholder': {
                color: 'var(--disabled)',
                opacity: 1,
              },
            },
          }}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option) => (
        <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{ 
              width: 32, 
              height: 32, 
              bgcolor: option.type === 'remote' ? '#4caf50' : '#1976d2' 
            }}
          >
            <LocationOnIcon sx={{ fontSize: 20, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {option.displayName}
            </Box>
            {option.type && (
              <Box sx={{ fontSize: '0.8rem', color: '#666', mt: 0.5 }}>
                {option.type.charAt(0).toUpperCase() + option.type.slice(1)}
                {option.country && ` • ${option.country}`}
              </Box>
            )}
          </Box>
        </Box>
      )}
      loading={loading}
      noOptionsText={inputValue.length < 2 ? "Type at least 2 characters to search" : "No locations found"}
    />
  );
};

export default LocationSearch; 