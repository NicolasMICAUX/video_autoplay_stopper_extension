const DEFAULT_WHITELIST = [
  'meet.google.com',
  'zoom.us',
  'teams.microsoft.com',
  'webex.com',
  'app.slack.com',
  'whereby.com',
  'jitsi.org'
];

// Initial setup
chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(['isEnabled', 'whitelist']);
  if (stored.isEnabled === undefined) {
    stored.isEnabled = true;
  }
  if (!Array.isArray(stored.whitelist)) {
    stored.whitelist = DEFAULT_WHITELIST;
  }
  await chrome.storage.local.set(stored);
  updateIcon(stored.isEnabled);
  createContextMenus();
});

chrome.runtime.onStartup.addListener(createContextMenus);

// Toggle on icon click
chrome.action.onClicked.addListener(async (tab) => {
  const { isEnabled } = await chrome.storage.local.get('isEnabled');
  const newState = !isEnabled;
  await chrome.storage.local.set({ isEnabled: newState });
  updateIcon(newState);
});

// Context menu creation
function createContextMenus() {
  try { chrome.contextMenus.removeAll(); } catch (e) {}
  chrome.contextMenus.create({
    id: 'vas-add-whitelist',
    title: 'Add this website to Video Autoplay Stopper whitelist',
    contexts: ['page']
  });
}

// Handle context menu click
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'vas-add-whitelist' && tab && tab.url) {
    try {
      const url = new URL(tab.url);
      const host = url.hostname;
      const { whitelist = [] } = await chrome.storage.local.get('whitelist');
      if (!whitelist.includes(host)) {
        whitelist.push(host);
        await chrome.storage.local.set({ whitelist });
        flashBadge('+WL');
      } else {
        flashBadge('IN');
      }
    } catch (e) {
      flashBadge('ERR');
    }
  }
});

function flashBadge(text) {
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: '#007bff' });
  setTimeout(async () => {
    const { isEnabled } = await chrome.storage.local.get('isEnabled');
    chrome.action.setBadgeText({ text: isEnabled ? 'ON' : 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: isEnabled ? '#28a745' : '#6c757d' });
  }, 1200);
}

function updateIcon(isEnabled) {
  const iconPath = isEnabled ? 'icon' : 'icon-off';
  chrome.action.setIcon({ path: { 128: `${iconPath}128.png` } });
  chrome.action.setBadgeText({ text: isEnabled ? 'ON' : 'OFF' });
  chrome.action.setBadgeBackgroundColor({ color: isEnabled ? '#28a745' : '#6c757d' });
}
