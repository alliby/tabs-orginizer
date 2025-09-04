// src/utils/tabUtils.ts

const checkLastError = () => {
  if (chrome.runtime.lastError) {
    throw new Error(chrome.runtime.lastError.message);
  }
};

export const getAllTabs = async () => {
  return new Promise<chrome.tabs.Tab[]>((resolve, reject) => {
    chrome.tabs.query({}, (tabs) => {
      try {
        checkLastError();
        resolve(tabs);
      } catch (error) {
        reject(error);
      }
    });
  });
};

export const groupTabs = async (tabIds: number[], groupName: string) => {
  return new Promise<number>((resolve, reject) => {
    chrome.tabs.group({
      tabIds: tabIds
    }, (groupId) => {
      try {
        checkLastError();
        chrome.tabGroups.update(groupId, { title: groupName }, () => {
          try {
            checkLastError();
            resolve(groupId);
          } catch (error) {
            reject(error);
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  });
};
