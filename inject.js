// Content script: disables autoplay unless hostname is whitelisted or extension disabled.

let isEnabled = true;
let whitelist = [];
const pageHost = location.hostname;

function hostInWhitelist(host, list) {
    return list.some(entry => host === entry || host.endsWith('.' + entry));
}

function disableVideoAutoplay(rootNodes) {
    if (!isEnabled) return;
    if (hostInWhitelist(pageHost, whitelist)) return; // Skip on whitelisted sites

    let videos = [];
    if (rootNodes && rootNodes.length) {
        const unique = new Set();
        rootNodes.forEach(node => {
            if (node.nodeType !== 1) return; // ELEMENT_NODE
            if (node.tagName === 'VIDEO') unique.add(node);
            if (node.querySelectorAll) node.querySelectorAll('video').forEach(v => unique.add(v));
        });
        videos = Array.from(unique);
    } else {
        videos = Array.from(document.querySelectorAll('video'));
    }
    videos.forEach(video => {
        video.autoplay = false;
        video.removeAttribute('autoplay');
        try { video.pause(); } catch (e) {}
    });
}

function loadSettingsAndRun() {
    chrome.storage.local.get(['isEnabled', 'whitelist'], res => {
        isEnabled = res.isEnabled !== undefined ? res.isEnabled : true;
        whitelist = Array.isArray(res.whitelist) ? res.whitelist : [];
        disableVideoAutoplay();
    });
}

loadSettingsAndRun();

chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    let rerun = false;
    if (changes.isEnabled) { isEnabled = changes.isEnabled.newValue; rerun = true; }
    if (changes.whitelist) { whitelist = changes.whitelist.newValue || []; rerun = true; }
    if (rerun) disableVideoAutoplay();
});

const observer = new MutationObserver(mutationsList => {
    const added = [];
    for (const m of mutationsList) {
        if (m.type === 'childList' && m.addedNodes.length) added.push(...m.addedNodes);
    }
    if (added.length) disableVideoAutoplay(added);
});

// Wait for body if document_start
function startObserve() {
    if (!document.body) return void setTimeout(startObserve, 50);
    observer.observe(document.body, { childList: true, subtree: true });
}
startObserve();