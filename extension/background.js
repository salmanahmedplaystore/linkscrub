// LinkScrub background service worker: right-click menu + clipboard copy.
// Everything runs locally. No network requests, no analytics, no storage.
importScripts('clean.js');

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.create({
    id: 'linkscrub-copy-clean-link',
    title: 'Copy clean link',
    contexts: ['link']
  });
  chrome.contextMenus.create({
    id: 'linkscrub-copy-clean-page-link',
    title: 'Copy clean page link',
    contexts: ['page']
  });
});

var creatingOffscreen = null;

function ensureOffscreenDocument() {
  return chrome.runtime
    .getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] })
    .then(function (contexts) {
      if (contexts.length > 0) return undefined;
      if (creatingOffscreen) return creatingOffscreen;
      creatingOffscreen = chrome.offscreen
        .createDocument({
          url: 'offscreen.html',
          reasons: ['CLIPBOARD'],
          justification: 'Copy the cleaned link to the clipboard when the user picks the LinkScrub right-click menu item.'
        })
        .then(function () {
          creatingOffscreen = null;
        })
        .catch(function (err) {
          creatingOffscreen = null;
          throw err;
        });
      return creatingOffscreen;
    });
}

function copyToClipboard(text) {
  return ensureOffscreenDocument().then(function () {
    return chrome.runtime.sendMessage({ type: 'linkscrub-copy', text: text });
  });
}

function flashBadge(text, color) {
  chrome.action.setBadgeBackgroundColor({ color: color });
  chrome.action.setBadgeText({ text: text });
  setTimeout(function () {
    chrome.action.setBadgeText({ text: '' });
  }, 1600);
}

chrome.contextMenus.onClicked.addListener(function (info, tab) {
  var raw =
    info.menuItemId === 'linkscrub-copy-clean-link'
      ? info.linkUrl
      : info.pageUrl || (tab && tab.url);
  if (!raw) return;

  var result = self.LinkScrubClean.cleanUrl(raw);
  if (!result) {
    flashBadge('!', '#c0392b');
    return;
  }

  copyToClipboard(result.cleaned)
    .then(function (response) {
      if (response && response.ok) {
        flashBadge('✓', '#0e7c66');
      } else {
        flashBadge('!', '#c0392b');
      }
    })
    .catch(function () {
      flashBadge('!', '#c0392b');
    });
});
