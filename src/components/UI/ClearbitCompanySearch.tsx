"use client";

import React, { useState, useEffect } from 'react';
import { Box, TextField, Autocomplete, CircularProgress, Avatar } from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';

// ClearbitCompanySearch Component
// Features: Real-time company search using Clearbit API

interface Company {
  name: string;
  logo?: string;
  description?: string;
  website?: string;
  domain?: string;
}

interface ClearbitCompanySearchProps {
  value: string;
  onChange: (value: string) => void;
  onCompanySelect?: (company: Company) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
}

const ClearbitCompanySearch: React.FC<ClearbitCompanySearchProps> = ({ 
  value, 
  onChange, 
  onCompanySelect,
  placeholder = "Company Name",
  label,
  required = false
}) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with value prop when it changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Function to get logo URL using Clearbit's logo CDN
  const getLogoUrl = (domain: string): string => {
    return `https://logo.clearbit.com/${domain}`;
  };

  const searchCompanies = async (query: string) => {
    
    if (!query || query.length < 2) {
      setCompanies([]);
      return;
    }

    setLoading(true);
    
    try {
      let companyResults: Company[] = [];
      
      // Call Clearbit Autocomplete API
      const apiUrl = `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(query)}`;
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (Array.isArray(data)) {
          data.forEach((company: any) => {
            if (company.name && company.domain) {
              const companyData: Company = {
                name: company.name,
                description: company.description || `${company.name} - ${company.domain}`,
                website: `https://${company.domain}`,
                domain: company.domain,
                logo: getLogoUrl(company.domain)
              };
              
              companyResults.push(companyData);
            }
          });
        }
      }

      // Deduplicate companies by name and domain
      const uniqueCompanies = companyResults.filter((company, index, self) => 
        index === self.findIndex(c => 
          c.name.toLowerCase() === company.name.toLowerCase() && 
          c.domain === company.domain
        )
      );
      
      setCompanies(uniqueCompanies);
      
    } catch (error) {
      // If the API fails or returns no results, clear the companies list
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    
    const timeoutId = setTimeout(() => {
      searchCompanies(inputValue);
    }, 300);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [inputValue]);

  const handleCompanySelect = (company: Company | string) => {
    
    if (typeof company === 'string') {
      onChange(company);
      setInputValue(company);
    } else {
      onChange(company.name);
      setInputValue(company.name);
      if (onCompanySelect) {
        onCompanySelect(company);
      }
    }
  };

  return (
    <Autocomplete
      freeSolo
      options={companies}
      getOptionKey={(option) => {
        if (typeof option === 'string') return option;
        return `${option.name}-${option.domain}`;
      }}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option;
        return option.name;
      }}
      inputValue={inputValue}
      onInputChange={(_, newInputValue) => {
        setInputValue(newInputValue);
        onChange(newInputValue);
      }}
      onChange={(_, newValue) => {
        handleCompanySelect(newValue || '');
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
                boxShadow: '0 0 0 2px rgba(25, 43, 142, 0.1)',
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
            startAdornment: <BusinessIcon sx={{ mr: 1, color: 'var(--primary)' }} />,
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
            src={option.logo}
            sx={{ width: 32, height: 32, bgcolor: '#f0f0f0' }}
          >
            <BusinessIcon sx={{ fontSize: 20, color: '#666' }} />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {option.name}
            </Box>
            {option.description && (
              <Box sx={{ fontSize: '0.8rem', color: '#666', mt: 0.5 }}>
                {option.description}
              </Box>
            )}
            {option.domain && (
              <Box sx={{ fontSize: '0.7rem', color: '#999', mt: 0.25 }}>
                {option.domain}
              </Box>
            )}
          </Box>
        </Box>
      )}
      loading={loading}
      noOptionsText={inputValue.length < 2 ? "Type at least 2 characters to search" : "No companies found"}
    />
  );
};

export default ClearbitCompanySearch; 