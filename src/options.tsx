import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { lightTheme, darkTheme, baseStyles } from './theme';

const DEFAULT_AI_PROMPT = `Propose tab groupings and names for the following tabs in JSON format: [TAB_INFO]. The JSON should be an array of objects, where each object represents a group and has two properties: 'groupName' (string, e.g., "Work Tabs") and 'tabIds' (array of numbers, containing the IDs of tabs belonging to that group). Example: [{ "groupName": "Work Tabs", "tabIds": [123, 456] }, { "groupName": "Social Media", "tabIds": [789] }].`;

const Options = () => {
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  const [themePreference, setThemePreference] = useState<string>('system'); // 'system', 'light', 'dark'
  const [message, setMessage] = useState<string | null>(null);
  const [currentTheme, setCurrentTheme] = useState(lightTheme); // State for current theme styles

  useEffect(() => {
    // Load saved custom prompt, Gemini API key, and theme preference
    chrome.storage.sync.get(['customPrompt', 'geminiApiKey', 'themePreference'], (result) => {
      if (result.customPrompt) {
        setCustomPrompt(result.customPrompt);
      }
      if (result.geminiApiKey) {
        setGeminiApiKey(result.geminiApiKey);
      }
      if (result.themePreference) {
        setThemePreference(result.themePreference);
      }
    });
  }, []);

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const selectedTheme = themePreference === 'dark' || (themePreference === 'system' && prefersDark) ? darkTheme : lightTheme;
    setCurrentTheme(selectedTheme);

    // Apply theme to body element using CSS variables
    document.documentElement.style.setProperty('--body-bg', selectedTheme.bodyBg);
    document.documentElement.style.setProperty('--text-color', selectedTheme.textColor);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      chrome.storage.sync.get(['themePreference'], (result) => {
        const savedThemePreference = result.themePreference || 'system';
        if (savedThemePreference === 'system') {
          const newTheme = mediaQuery.matches ? darkTheme : lightTheme;
          setCurrentTheme(newTheme);
          document.documentElement.style.setProperty('--body-bg', newTheme.bodyBg);
          document.documentElement.style.setProperty('--text-color', newTheme.textColor);
        }
      });
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [themePreference]);

  const currentStyles = {
    // body style removed from here
    h1: {
      ...baseStyles.h1,
      color: currentTheme.primaryColor,
    },
    h2: {
      ...baseStyles.h2,
      color: currentTheme.textColor,
    },
    p: {
      ...baseStyles.p,
      color: currentTheme.textColor,
    },
    button: {
      ...baseStyles.button,
      backgroundColor: currentTheme.primaryColor,
      color: 'white',
    },
    buttonHover: {
      ...baseStyles.buttonHover,
      backgroundColor: currentTheme.buttonHoverBg,
    },
    buttonDisabled: {
      ...baseStyles.buttonDisabled,
    },
    input: {
      ...baseStyles.input,
      borderColor: currentTheme.borderColor,
      color: currentTheme.textColor,
      backgroundColor: currentTheme.cardBg,
    },
    inputFocus: {
      ...baseStyles.inputFocus,
      borderColor: currentTheme.primaryColor,
      boxShadow: '0 0 0 3px ' + currentTheme.primaryColor.replace('rgb', 'rgba').replace(')', ', 0.2)'),
    },
    textarea: {
      ...baseStyles.textarea,
      borderColor: currentTheme.borderColor,
      color: currentTheme.textColor,
      backgroundColor: currentTheme.cardBg,
    },
    textareaFocus: {
      ...baseStyles.textareaFocus,
      borderColor: currentTheme.primaryColor,
      boxShadow: '0 0 0 3px ' + currentTheme.primaryColor.replace('rgb', 'rgba').replace(')', ', 0.2)'),
    },
    errorMessage: {
      ...baseStyles.errorMessage,
      color: currentTheme.errorColor,
      backgroundColor: currentTheme.errorBg,
      borderColor: currentTheme.errorBorder,
    },
    successMessage: {
      ...baseStyles.successMessage,
      color: currentTheme.successColor,
      backgroundColor: currentTheme.successBg,
      borderColor: currentTheme.successBorder,
    },
    sectionContainer: {
      ...baseStyles.sectionContainer,
      backgroundColor: currentTheme.cardBg,
      boxShadow: '0 5px 15px ' + currentTheme.shadowColor,
    },
    buttonGroup: {
      ...baseStyles.buttonGroup,
    },
    select: {
      ...baseStyles.select,
      borderColor: currentTheme.borderColor,
      color: currentTheme.textColor,
      backgroundColor: currentTheme.cardBg,
    },
  };

  const saveOptions = () => {
    chrome.storage.sync.set({ customPrompt: customPrompt, geminiApiKey: geminiApiKey, themePreference: themePreference }, () => {
      if (chrome.runtime.lastError) {
        setMessage(`Error saving options: ${chrome.runtime.lastError.message}`);
      } else {
        setMessage('Options saved successfully!');
        setTimeout(() => setMessage(null), 3000); // Clear message after 3 seconds
      }
    });
  };

  return (
    <div style={{
      // Apply padding and minWidth here, as body styles are now handled by CSS variables
      padding: baseStyles.body.padding,
      minWidth: baseStyles.body.minWidth,
    }}>
      <h1 style={currentStyles.h1}>Tab Organizer AI Options</h1>

      {message && <p style={message.startsWith('Error') ? currentStyles.errorMessage : currentStyles.successMessage}>{message}</p>}

      <div style={currentStyles.sectionContainer}>
        <h2 style={currentStyles.h2}>Theme</h2>
        <select
          style={currentStyles.select}
          value={themePreference}
          onChange={(e) => setThemePreference(e.target.value)}
        >
          <option value="system">System Default</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <div style={currentStyles.sectionContainer}>
        <h2 style={currentStyles.h2}>Gemini API Key</h2>
        <p style={currentStyles.p}>Enter your Gemini API Key for AI-powered naming.</p>
        <input
          type="password"
          value={geminiApiKey}
          onChange={(e) => setGeminiApiKey(e.target.value)}
          placeholder="YOUR_GEMINI_API_KEY"
          style={currentStyles.input}
        />
      </div>

      <div style={currentStyles.sectionContainer}>
        <h2 style={currentStyles.h2}>Default AI Prompt</h2>
        <p style={currentStyles.p}>Customize the prompt sent to the AI for tab grouping suggestions. Use [TAB_INFO] as a placeholder for the JSON array of tab information.</p>
        <textarea
          rows={10}
          cols={50}
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          style={currentStyles.textarea}
        ></textarea>
      </div>

      <div style={currentStyles.buttonGroup}>
        <button style={currentStyles.button} onClick={saveOptions}>Save Options</button>
      </div>
    </div>
  );
};

document.addEventListener('DOMContentLoaded', () => {
  console.log("DOMContentLoaded fired for Options component.");
  const rootElement = document.getElementById('root');
  if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <Options />
      </React.StrictMode>
    );
  } else {
    console.error("Root element with ID 'root' not found for Options component.");
  }
});