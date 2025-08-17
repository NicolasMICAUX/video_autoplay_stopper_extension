// Initial state setup
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ isEnabled: true });
  updateIcon(true);
});

// Toggle on icon click
chrome.action.onClicked.addListener(async (tab) => {
  const { isEnabled } = await chrome.storage.local.get("isEnabled");
  const newState = !isEnabled;
  chrome.storage.local.set({ isEnabled: newState });
  updateIcon(newState);
  if (newState) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["inject.js"]
    });
  }
});

function updateIcon(isEnabled) {
  const iconPath = isEnabled ? "icon" : "icon-off";
  chrome.action.setIcon({
    path: {
      128: `${iconPath}128.png`
    }
  });
  chrome.action.setBadgeText({ text: isEnabled ? "ON" : "OFF" });
  chrome.action.setBadgeBackgroundColor({
    color: isEnabled ? "#28a745" : "#6c757d"
  });
}
