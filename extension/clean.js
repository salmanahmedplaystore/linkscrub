// LinkScrub URL cleaning logic. Shared by popup and background service worker.
// Only known tracking parameters are removed. Functional parameters
// (ref, id, q, page, etc.) and the URL hash are always preserved, and the
// raw encoding of kept parameters is left untouched.
(function (global) {
  'use strict';

  var TRACKERS = new Set([
    'fbclid',    // Facebook
    'gclid',     // Google Ads
    'dclid',     // Google Display
    'gbraid',    // Google Ads (iOS)
    'wbraid',    // Google Ads (web-to-app)
    'msclkid',   // Microsoft Ads
    'mc_cid',    // Mailchimp campaign
    'mc_eid',    // Mailchimp email
    'igshid',    // Instagram
    'ttclid',    // TikTok
    'twclid',    // X / Twitter
    'li_fat_id', // LinkedIn
    '_hsenc',    // HubSpot
    '_hsmi',     // HubSpot
    'vero_id',   // Vero
    'rb_clickid',// Reddit
    's_cid'      // Adobe Analytics
  ]);

  function isTrackerParam(rawKey) {
    var key = rawKey;
    try {
      key = decodeURIComponent(rawKey.replace(/\+/g, ' '));
    } catch (e) {
      // Keep the raw key if it is not valid percent-encoding.
    }
    key = key.toLowerCase();
    return key.indexOf('utm_') === 0 || TRACKERS.has(key);
  }

  // Returns { original, cleaned, removed: [paramName, ...] } or null
  // when the input is not a valid absolute URL.
  function cleanUrl(input) {
    if (typeof input !== 'string' || input.length === 0) return null;
    var url;
    try {
      url = new URL(input);
    } catch (e) {
      return null;
    }

    var removed = [];
    if (url.search.length > 1) {
      var pairs = url.search.slice(1).split('&');
      var kept = [];
      for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i];
        var eq = pair.indexOf('=');
        var rawKey = eq === -1 ? pair : pair.slice(0, eq);
        if (rawKey.length > 0 && isTrackerParam(rawKey)) {
          removed.push(rawKey);
        } else {
          kept.push(pair);
        }
      }
      if (removed.length > 0) {
        url.search = kept.length > 0 ? '?' + kept.join('&') : '';
      }
    }

    return {
      original: input,
      // If nothing was removed, return the input byte-for-byte so the
      // link the user copies is exactly the link they saw.
      cleaned: removed.length > 0 ? url.toString() : input,
      removed: removed
    };
  }

  global.LinkScrubClean = { cleanUrl: cleanUrl, isTrackerParam: isTrackerParam };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.LinkScrubClean;
  }
})(typeof self !== 'undefined' ? self : this);
