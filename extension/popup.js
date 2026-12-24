// LinkScrub popup: shows the current tab link, the cleaned link, and the
// tracking parameters that were removed. All local, no network requests.
(function () {
  'use strict';

  var originalEl = document.getElementById('original-url');
  var cleanedEl = document.getElementById('cleaned-url');
  var removedEl = document.getElementById('removed-list');
  var copyButton = document.getElementById('copy-button');
  var statusEl = document.getElementById('status');
  var cleanedUrl = '';

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.className = isError ? 'error' : '';
  }

  function renderRemoved(removed) {
    removedEl.textContent = '';
    if (removed.length === 0) {
      var none = document.createElement('span');
      none.className = 'none';
      none.textContent = 'None found — this link is already clean.';
      removedEl.appendChild(none);
      return;
    }
    // One chip per parameter name, with a count when it appeared twice+.
    var counts = {};
    removed.forEach(function (name) {
      counts[name] = (counts[name] || 0) + 1;
    });
    Object.keys(counts).forEach(function (name) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = counts[name] > 1 ? name + ' ×' + counts[name] : name;
      removedEl.appendChild(chip);
    });
  }

  function showUrl(rawUrl) {
    var result = rawUrl ? self.LinkScrubClean.cleanUrl(rawUrl) : null;
    if (!result) {
      originalEl.value = rawUrl || '';
      cleanedEl.value = '';
      cleanedUrl = '';
      copyButton.disabled = true;
      renderRemoved([]);
      setStatus('This page has no shareable web link to clean.', true);
      return;
    }
    originalEl.value = result.original;
    cleanedEl.value = result.cleaned;
    cleanedUrl = result.cleaned;
    copyButton.disabled = false;
    renderRemoved(result.removed);
    setStatus('');
  }

  function fallbackCopy(text) {
    var buffer = document.createElement('textarea');
    buffer.value = text;
    buffer.style.position = 'fixed';
    buffer.style.opacity = '0';
    document.body.appendChild(buffer);
    buffer.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    buffer.remove();
    return ok;
  }

  copyButton.addEventListener('click', function () {
    if (!cleanedUrl) return;
    var done = function (ok) {
      if (ok) {
        copyButton.textContent = 'Copied ✓';
        setStatus('Clean link copied to your clipboard.');
        setTimeout(function () {
          copyButton.textContent = 'Copy Clean Link';
        }, 1800);
      } else {
        cleanedEl.select();
        setStatus('Copy failed — the clean link is selected, press Ctrl+C.', true);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cleanedUrl).then(
        function () { done(true); },
        function () { done(fallbackCopy(cleanedUrl)); }
      );
    } else {
      done(fallbackCopy(cleanedUrl));
    }
  });

  // A ?url= parameter lets us preview/test the popup with a sample link.
  // Normal use has no parameter and reads the active tab instead.
  var preview = new URLSearchParams(location.search).get('url');
  if (preview) {
    showUrl(preview);
  } else if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      showUrl(tabs && tabs[0] ? tabs[0].url : '');
    });
  } else {
    showUrl('');
  }
})();
