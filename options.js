const DEFAULT_WHITELIST = [
  'meet.google.com',
  'zoom.us',
  'teams.microsoft.com',
  'webex.com',
  'app.slack.com',
  'whereby.com',
  'jitsi.org'
];

const listEl = document.getElementById('whitelist');
const inputEl = document.getElementById('domainInput');
const addBtn = document.getElementById('addBtn');
const resetBtn = document.getElementById('resetDefaultsBtn');
const enabledToggle = document.getElementById('enabledToggle');

function sanitizeHost(raw) {
  raw = raw.trim();
  if (!raw) return '';
  // If user pastes full URL, extract hostname
  try {
    if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw; // ensure scheme for URL parsing
    const u = new URL(raw);
    return u.hostname.toLowerCase();
  } catch (e) {
    return raw.toLowerCase();
  }
}

function render(whitelist) {
  listEl.innerHTML = '';
  if (!whitelist.length) {
    const li = document.createElement('li');
    li.textContent = 'No domains whitelisted.';
    listEl.appendChild(li);
    return;
  }
  whitelist.sort((a,b) => a.localeCompare(b));
  whitelist.forEach(host => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = host;
    span.className = 'host';
    const rm = document.createElement('button');
    rm.textContent = 'Remove';
    rm.className = 'remove';
    rm.addEventListener('click', async () => {
      const { whitelist: current = [] } = await chrome.storage.local.get('whitelist');
      const updated = current.filter(h => h !== host);
      await chrome.storage.local.set({ whitelist: updated });
      render(updated);
    });
    li.appendChild(span);
    li.appendChild(rm);
    listEl.appendChild(li);
  });
}

addBtn.addEventListener('click', async () => {
  const host = sanitizeHost(inputEl.value);
  if (!host) return;
  const { whitelist = [] } = await chrome.storage.local.get('whitelist');
  if (!whitelist.includes(host)) {
    whitelist.push(host);
    await chrome.storage.local.set({ whitelist });
    render(whitelist);
  }
  inputEl.value = '';
  inputEl.focus();
});

inputEl.addEventListener('keypress', e => { if (e.key === 'Enter') addBtn.click(); });

resetBtn.addEventListener('click', async () => {
  if (!confirm('Replace your whitelist with the default meeting domains?')) return;
  await chrome.storage.local.set({ whitelist: DEFAULT_WHITELIST.slice() });
  render(DEFAULT_WHITELIST.slice());
});

enabledToggle.addEventListener('change', async () => {
  await chrome.storage.local.set({ isEnabled: enabledToggle.checked });
});

async function init() {
  const { whitelist = [], isEnabled = true } = await chrome.storage.local.get(['whitelist','isEnabled']);
  enabledToggle.checked = !!isEnabled;
  render(Array.isArray(whitelist) ? whitelist : []);
}

init();
