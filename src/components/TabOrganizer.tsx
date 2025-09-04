// src/components/TabOrganizer.tsx

import React, { useEffect, useState, useMemo } from 'react';
import { getAllTabs, groupTabs } from '../utils/tabUtils';
import { getAIResponse } from '../utils/aiUtils';
import { lightTheme, darkTheme, baseStyles } from '../theme';

interface Tab {
  id: number;
  title: string;
  url: string;
  favIconUrl?: string;
}

interface TabGroupProposition {
  groupName: string;
  tabIds: number[];
}

const DEFAULT_AI_PROMPT = `Propose tab groupings and names for the following tabs in JSON format: [TAB_INFO]. The JSON should be an array of objects, where each object represents a group and has two properties: 'groupName' (string, e.g., "Work Tabs") and 'tabIds' (array of numbers, containing the IDs of tabs belonging to that group). Example: [{ "groupName": "Work Tabs", "tabIds": [123, 456] }, { "groupName": "Social Media", "tabIds": [789] }].`;

const TabOrganizer: React.FC = () => {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [proposition, setProposition] = useState<TabGroupProposition[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState<string>(DEFAULT_AI_PROMPT);
  const [theme, setTheme] = useState<typeof lightTheme>(lightTheme); // Default to light theme

  useEffect(() => {
    // Load custom AI prompt and theme preference
    chrome.storage.sync.get(['customPrompt', 'themePreference'], (result) => {
      if (result.customPrompt) {
        setAiPrompt(result.customPrompt);
      } else {
        setAiPrompt(DEFAULT_AI_PROMPT);
      }

      const savedThemePreference = result.themePreference || 'system';
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      if (savedThemePreference === 'dark' || (savedThemePreference === 'system' && prefersDark)) {
        setTheme(darkTheme);
      } else {
        setTheme(lightTheme);
      }
    });

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      chrome.storage.sync.get(['themePreference'], (result) => {
        const savedThemePreference = result.themePreference || 'system';
        if (savedThemePreference === 'system') {
          setTheme(mediaQuery.matches ? darkTheme : lightTheme);
        }
      });
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const currentStyles = {
    body: {
      ...baseStyles.body,
      backgroundColor: theme.bodyBg,
      color: theme.textColor,
    },
    h1: {
      ...baseStyles.h1,
      color: theme.primaryColor,
    },
    h2: {
      ...baseStyles.h2,
      color: theme.textColor,
    },
    h3: {
      ...baseStyles.h3,
      color: theme.lightTextColor,
    },
    button: {
      ...baseStyles.button,
      backgroundColor: theme.primaryColor,
      color: 'white',
    },
    buttonHover: {
      ...baseStyles.buttonHover,
      backgroundColor: theme.buttonHoverBg,
    },
    buttonDisabled: {
      ...baseStyles.buttonDisabled,
    },
    input: {
      ...baseStyles.input,
      borderColor: theme.borderColor,
      color: theme.textColor,
      backgroundColor: theme.cardBg,
    },
    inputFocus: {
      ...baseStyles.inputFocus,
      borderColor: theme.primaryColor,
      boxShadow: `0 0 0 3px ${theme.primaryColor.replace('rgb', 'rgba').replace(')', ', 0.2)')}`,
    },
    ul: {
      ...baseStyles.ul,
    },
    li: {
      ...baseStyles.li,
      backgroundColor: theme.cardBg,
      borderColor: theme.borderColor,
      boxShadow: `0 2px 8px ${theme.shadowColor}`,
    },
    liA: {
      ...baseStyles.liA,
      color: theme.primaryColor,
    },
    errorMessage: {
      ...baseStyles.errorMessage,
      color: theme.errorColor,
      backgroundColor: theme.errorBg,
      borderColor: theme.errorBorder,
    },
    successMessage: {
      ...baseStyles.successMessage,
      color: theme.successColor,
      backgroundColor: theme.successBg,
      borderColor: theme.successBorder,
    },
    sectionContainer: {
      ...baseStyles.sectionContainer,
      backgroundColor: theme.cardBg,
      boxShadow: `0 5px 15px ${theme.shadowColor}`,
    },
    buttonGroup: {
      ...baseStyles.buttonGroup,
    },
  };

  const handleScanTabs = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const allTabs = await getAllTabs();
      setTabs(allTabs as Tab[]);

      const tabInfo = allTabs.map(tab => ({ id: tab.id, title: tab.title, url: tab.url }));
      const promptToSend = aiPrompt.replace('[TAB_INFO]', JSON.stringify(tabInfo));

      console.log("Prompt sent to AI:", promptToSend);

      const aiResponse = await getAIResponse(promptToSend);
      console.log("AI Raw Response:", aiResponse);

      const parsedProposition = JSON.parse(aiResponse);
      console.log("AI Parsed Proposition:", parsedProposition);

      if (Array.isArray(parsedProposition) && parsedProposition.every(p => p.groupName && Array.isArray(p.tabIds))) {
        setProposition(parsedProposition);
      } else {
        setErrorMessage("AI response is not in the expected format. Please try again.");
        setProposition(null);
      }
    } catch (error: any) {
      setErrorMessage(`Failed to get tab grouping proposition: ${error.message || error}`);
      setProposition(null);
    }
    setLoading(false);
  };

  const handleApplyProposition = async () => {
    setErrorMessage(null);
    if (proposition) {
      console.log("Applying proposition:", proposition);
      try {
        for (const group of proposition) {
          console.log(`Grouping tabs: ${group.tabIds} into group: ${group.groupName}`);
          if (group.tabIds.length > 0) { // Only group if there are tabs to group
            await groupTabs(group.tabIds, group.groupName);
          } else {
            console.warn(`Skipping empty group: ${group.groupName}`);
          }
        }
        const updatedTabs = await getAllTabs();
        setTabs(updatedTabs as Tab[]);
        setProposition(null);
      } catch (error: any) {
        setErrorMessage(`Failed to apply proposition: ${error.message || error}`);
      }
    }
  };

  const handleGenerateNewProposition = () => {
    setErrorMessage(null);
    setProposition(null);
    handleScanTabs();
  };

  return (
    <div style={currentStyles.body}>
      {errorMessage && <p style={currentStyles.errorMessage}>Error: {errorMessage}</p>}

      {!proposition && !loading && (
        <div style={currentStyles.sectionContainer}>
          <div style={currentStyles.buttonGroup}>
            <button style={currentStyles.button} onClick={handleScanTabs}>Scan Tabs for Grouping</button>
          </div>
        </div>
      )}

      {loading && <p>Scanning and generating proposition...</p>}

      {proposition && (
        <div style={currentStyles.sectionContainer}>
          <h2 style={currentStyles.h2}>Proposed Tab Groupings</h2>
          {proposition.map((group, index) => (
            <div key={index}>
              <h3 style={currentStyles.h3}>{group.groupName}</h3>
              <ul style={currentStyles.ul}>
                {group.tabIds.map(tabId => {
                  const tab = tabs.find(t => t.id === tabId);
                  return tab ? (
                    <li style={currentStyles.li} key={tab.id}>
                      <img src={tab.favIconUrl} alt="favicon" style={baseStyles.liImg} width="16" height="16" />
                      <a href={tab.url} target="_blank" rel="noopener noreferrer" style={currentStyles.liA}>
                        {tab.title}
                      </a>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          ))}
          <div style={currentStyles.buttonGroup}>
            <button style={currentStyles.button} onClick={handleApplyProposition}>Apply Proposition</button>
            <button style={currentStyles.button} onClick={handleGenerateNewProposition}>Generate New Proposition</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TabOrganizer;