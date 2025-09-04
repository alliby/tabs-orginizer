// src/background.ts

console.log("Tab Organizer AI background script running.");

chrome.runtime.onInstalled.addListener(() => {
  console.log("Tab Organizer AI extension installed.");
});
