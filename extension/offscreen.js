// Offscreen clipboard helper. The background service worker has no DOM,
// so copying from the right-click menu happens here. The text never leaves
// the browser; it is written straight to the user's clipboard.
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (!message || message.type !== 'linkscrub-copy') return false;
  var buffer = document.getElementById('clipboard-buffer');
  buffer.value = message.text;
  buffer.select();
  var ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  buffer.value = '';
  sendResponse({ ok: ok });
  return false;
});
