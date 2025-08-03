// General utility functions

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString()
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString()
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function classNames(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

// Company logo utility functions
export const getCompanyLogo = (logoUrl?: string): string => {
  if (!logoUrl) return '';
  return logoUrl;
};

export const handleLogoError = (event: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = event.target as HTMLImageElement;
  target.style.display = 'none';
};

// Location display utility function
export const formatLocationDisplay = (locationData?: any, fallbackLocation?: string): string => {
  if (!locationData) {
    return fallbackLocation || 'Location not specified';
  }

  const { city, state, country } = locationData;
  
  if (city && state && country) {
    return `${city}, ${state}, ${country}`;
  } else if (city && country) {
    return `${city}, ${country}`;
  } else if (state && country) {
    return `${state}, ${country}`;
  } else if (country) {
    return country;
  } else if (city) {
    return city;
  } else if (state) {
    return state;
  }
  
  return fallbackLocation || 'Location not specified';
}; 