function disable_video_autoplay(rootNodes) {
    if (!isEnabled) return;

    let videos = [];
    if (rootNodes && rootNodes.length) {
        const unique = new Set();
        rootNodes.forEach(node => {
            // Only element nodes
            if (node.nodeType !== 1) return; // 1 = ELEMENT_NODE

            // If the added node itself is a <video>
            if (node.tagName === 'VIDEO') unique.add(node);

            // Any descendant <video> elements
            if (node.querySelectorAll) {
                node.querySelectorAll('video').forEach(v => unique.add(v));
            }
        });
        videos = Array.from(unique);
    } else {
        // Fallback / initial pass: all videos in the document
        videos = Array.from(document.querySelectorAll('video'));
    }

    videos.forEach(video => {
        video.autoplay = false;
        video.removeAttribute('autoplay');
        try { video.pause(); } catch (e) {}
    });
}

let isEnabled = true; // Default value for the extension

// Check if the extension is enabled in chrome.storage.local
chrome.storage.local.get(['isEnabled'], function(result) {
    isEnabled = result.isEnabled !== undefined ? result.isEnabled : true; // Default to true if not set
    disable_video_autoplay();
});

const observer = new MutationObserver(function(mutationsList) {
    const added = [];
    for (const mutation of mutationsList) {
        if (mutation.type === 'childList' && mutation.addedNodes.length) {
            added.push(...mutation.addedNodes);
        }
    }
    if (added.length) {
        disable_video_autoplay(added);
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});