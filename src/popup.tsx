import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import TabOrganizer from './components/TabOrganizer';
import { lightTheme, darkTheme, baseStyles } from './theme';

const Popup = () => {
  const [theme, setTheme] = useState<typeof lightTheme>(lightTheme); // Default to light theme

  useEffect(() => {
    // Load theme preference
    chrome.storage.sync.get(['themePreference'], (result) => {
      const savedThemePreference = result.themePreference || 'system';
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      const selectedTheme = savedThemePreference === 'dark' || (savedThemePreference === 'system' && prefersDark) ? darkTheme : lightTheme;
      setTheme(selectedTheme);

      // Apply theme to body element using CSS variables
      document.documentElement.style.setProperty('--body-bg', selectedTheme.bodyBg);
      document.documentElement.style.setProperty('--text-color', selectedTheme.textColor);
    });

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      chrome.storage.sync.get(['themePreference'], (result) => {
        const savedThemePreference = result.themePreference || 'system';
        if (savedThemePreference === 'system') {
          const newTheme = mediaQuery.matches ? darkTheme : lightTheme;
          setTheme(newTheme);
          document.documentElement.style.setProperty('--body-bg', newTheme.bodyBg);
          document.documentElement.style.setProperty('--text-color', newTheme.textColor);
        }
      });
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const currentStyles = {
    h1: {
      ...baseStyles.h1,
      color: theme.primaryColor,
    },
  };

  return (
    <div style={{
      // Removed width: '100%' from here
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh', // Ensure height for vertical centering
      boxSizing: 'border-box',
    }}>
      <h1 style={currentStyles.h1}>Tab Organizer AI</h1>
      <TabOrganizer />
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);