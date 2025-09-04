// src/utils/aiUtils.ts

// Placeholder for a function that would interact with an AI model
export const getAIResponse = async (prompt: string): Promise<string> => {
  console.log("Attempting AI response for prompt:", prompt);

  const apiKeyResult = await new Promise<{ geminiApiKey?: string }>((resolve) => {
    chrome.storage.sync.get(['geminiApiKey'], (result) => {
      resolve(result);
    });
  });

  const apiKey = apiKeyResult.geminiApiKey;

  if (!apiKey) {
    console.warn("Gemini API key not found. Please set it in the extension options.");
    throw new Error("Gemini API key missing.");
  }

  // Simulate a network delay for the API call
  await new Promise(resolve => setTimeout(resolve, 1000));

  // --- Placeholder for actual Gemini API call ---
  // In a real implementation, you would use a library or fetch to call the Gemini API.
  // Example (conceptual, not runnable without actual API endpoint and library):
  /*
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );
    const data = await response.json();
    if (data.candidates && data.candidates.length > 0) {
      return data.candidates[0].content.parts[0].text;
    } else {
      console.error("Gemini API returned no candidates:", data);
      throw new Error("Gemini API returned no candidates.");
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error(`Gemini API error: ${error.message || error}`);
  }
  */
  // --- End Placeholder ---

  // Simulated AI logic for grouping propositions
  if (prompt.includes("Propose tab groupings and names")) {
    const tabInfoMatch = prompt.match(/JSON format: (.*)\. The JSON should be an array of objects/);
    if (tabInfoMatch && tabInfoMatch[1]) {
      try {
        const tabInfo = JSON.parse(tabInfoMatch[1]);
        if (Array.isArray(tabInfo)) {
          const grouped: { [key: string]: number[] } = {};
          const unassignedTabIds: number[] = [];

          // Define some intelligent grouping rules
          const rules = [
            { name: "Search", keywords: ["google.com", "bing.com", "duckduckgo.com", "search"] },
            { name: "Video", keywords: ["youtube.com", "vimeo.com", "netflix.com", "hulu.com"] },
            { name: "Development", keywords: ["github.com", "stackoverflow.com", "developer.mozilla.org", "code"] },
            { name: "Social", keywords: ["facebook.com", "twitter.com", "linkedin.com", "instagram.com"] },
            { name: "News", keywords: ["nytimes.com", "bbc.com", "cnn.com", "news"] },
          ];

          tabInfo.forEach((tab: any) => {
            let assigned = false;
            for (const rule of rules) {
              const lowerCaseTitle = tab.title.toLowerCase();
              const lowerCaseUrl = tab.url.toLowerCase();
              if (rule.keywords.some(keyword => lowerCaseTitle.includes(keyword) || lowerCaseUrl.includes(keyword))) {
                if (!grouped[rule.name]) {
                  grouped[rule.name] = [];
                }
                grouped[rule.name].push(tab.id);
                assigned = true;
                break;
              }
            }
            if (!assigned) {
              unassignedTabIds.push(tab.id);
            }
          });

          // Group remaining tabs by their primary domain or into an "Other" group
          unassignedTabIds.forEach(tabId => {
            const tab = tabInfo.find((t: any) => t.id === tabId);
            if (tab) {
              try {
                const url = new URL(tab.url);
                const domain = url.hostname.replace("www.", "").split(".")[0] || "Other";
                if (!grouped[domain]) {
                  grouped[domain] = [];
                }
                grouped[domain].push(tab.id);
              } catch (e) {
                if (!grouped["Other"]) {
                  grouped["Other"] = [];
                }
                grouped["Other"].push(tab.id);
              }
            }
          });

          const propositions = Object.keys(grouped).map(groupName => ({
            groupName: groupName,
            tabIds: grouped[groupName]
          }));
          return JSON.stringify(propositions);
        }
      } catch (e) {
        console.error("Error parsing tab info from prompt:", e);
        throw new Error("Invalid tab information in prompt.");
      }
    }
  }

  throw new Error("Could not generate AI proposition.");
};

// The suggestGroupName is no longer directly used in the new workflow for initial grouping
// It could be repurposed for renaming existing groups if needed.
export const suggestGroupName = async (tabTitles: string[]): Promise<string> => {
  if (tabTitles.length === 0) {
    return "New Group";
  }

  const prompt = `Suggest a concise and descriptive group name for tabs with the following titles: ${tabTitles.join(", ")}.`;
  try {
    const aiSuggestedName = await getAIResponse(prompt);
    // Fallback to heuristic if AI suggestion is generic or fails
    if (aiSuggestedName.startsWith("AI Suggested (Simulated): Smart Group") || aiSuggestedName.startsWith("AI_NAMING_FAILED")) {
      // Simple heuristic: if all tabs are from the same domain, suggest that domain
      const domains = tabTitles.map(title => {
        try {
          const url = new URL(title); // Assuming title might be a URL for simplicity
          return url.hostname;
        } catch (e) {
          return "";
        }
      }).filter(Boolean);

      const uniqueDomains = [...new Set(domains)];

      if (uniqueDomains.length === 1 && uniqueDomains[0] !== "") {
        return uniqueDomains[0].replace("www.", "").split(".")[0] + " Group";
      }

      // Fallback to a generic name or first few words of titles
      const firstWords = tabTitles.map(title => title.split(" ")[0]).join(", ");
      return `Group of ${firstWords.substring(0, 20)}...`;
    }

    return aiSuggestedName;
  } catch (error) {
    console.error("Error in suggestGroupName:", error);
    // Fallback to heuristic if AI call fails
    const domains = tabTitles.map(title => {
      try {
        const url = new URL(title); // Assuming title might be a URL for simplicity
        return url.hostname;
      } catch (e) {
        return "";
      }
    }).filter(Boolean);

    const uniqueDomains = [...new Set(domains)];

    if (uniqueDomains.length === 1 && uniqueDomains[0] !== "") {
      return uniqueDomains[0].replace("www.", "").split(".")[0] + " Group";
    }

    const firstWords = tabTitles.map(title => title.split(" ")[0]).join(", ");
    return `Group of ${firstWords.substring(0, 20)}...`;
  }
};