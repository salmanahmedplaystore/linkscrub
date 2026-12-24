// LinkScrub URL-cleaning unit tests. Run: node tests/run-tests.js
'use strict';
const { cleanUrl } = require('../extension/clean.js');

let pass = 0;
let fail = 0;
const rows = [];

function check(name, input, expectedCleaned, expectedRemoved) {
  const r = cleanUrl(input);
  let ok;
  let got;
  if (expectedCleaned === null) {
    ok = r === null;
    got = r === null ? 'null' : r.cleaned;
  } else {
    ok =
      r !== null &&
      r.cleaned === expectedCleaned &&
      JSON.stringify(r.removed) === JSON.stringify(expectedRemoved);
    got = r === null ? 'null' : r.cleaned + '  removed=[' + r.removed.join(',') + ']';
  }
  if (ok) pass++; else fail++;
  rows.push({ name, ok, input, expected: expectedCleaned, got });
}

// --- Every tracker type ---
const trackers = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'utm_id', 'fbclid', 'gclid', 'dclid', 'gbraid', 'wbraid', 'msclkid',
  'mc_cid', 'mc_eid', 'igshid', 'ttclid', 'twclid', 'li_fat_id',
  '_hsenc', '_hsmi', 'vero_id', 'rb_clickid', 's_cid'
];
for (const t of trackers) {
  check(
    'tracker ' + t,
    'https://example.com/page?id=42&' + t + '=abc123',
    'https://example.com/page?id=42',
    [t]
  );
}

// --- Combined real-world links ---
check(
  'facebook share link',
  'https://shop.example.com/item/9?color=red&fbclid=IwAR123&utm_source=facebook&utm_medium=cpc',
  'https://shop.example.com/item/9?color=red',
  ['fbclid', 'utm_source', 'utm_medium']
);
check(
  'google ad link',
  'https://example.com/pricing?gclid=EAIaIQ&plan=pro&gbraid=xyz',
  'https://example.com/pricing?plan=pro',
  ['gclid', 'gbraid']
);
check(
  'newsletter link',
  'https://blog.example.com/post?utm_campaign=weekly&mc_cid=aa&mc_eid=bb&slug=hello',
  'https://blog.example.com/post?slug=hello',
  ['utm_campaign', 'mc_cid', 'mc_eid']
);

// --- Functional params preserved ---
check(
  'functional params kept (ref/id/q/page)',
  'https://example.com/search?q=shoes&page=2&ref=homepage&id=7&utm_source=google',
  'https://example.com/search?q=shoes&page=2&ref=homepage&id=7',
  ['utm_source']
);
check(
  'similar-looking params kept',
  'https://example.com/?utm=1&source=app&campaign=summer&gcl=2&fb=3',
  'https://example.com/?utm=1&source=app&campaign=summer&gcl=2&fb=3',
  []
);
check(
  'param order preserved',
  'https://example.com/?b=2&utm_medium=x&a=1&c=3',
  'https://example.com/?b=2&a=1&c=3',
  ['utm_medium']
);

// --- Hash preserved ---
check(
  'hash section kept',
  'https://example.com/guide?utm_source=news#install-steps',
  'https://example.com/guide#install-steps',
  ['utm_source']
);
check(
  'hash with params untouched',
  'https://example.com/app?id=5&gclid=x#/route?utm_source=inside-hash&tab=2',
  'https://example.com/app?id=5#/route?utm_source=inside-hash&tab=2',
  ['gclid']
);

// --- Encoded values preserved byte-for-byte ---
check(
  'encoded values kept raw',
  'https://example.com/s?q=hello%20world%2Ftest&next=%2Fhome%3Fa%3D1&utm_source=x',
  'https://example.com/s?q=hello%20world%2Ftest&next=%2Fhome%3Fa%3D1',
  ['utm_source']
);
check(
  'plus signs kept',
  'https://example.com/s?q=clean+links&fbclid=zzz',
  'https://example.com/s?q=clean+links',
  ['fbclid']
);
check(
  'encoded tracker value with = signs',
  'https://example.com/?id=1&_hsenc=p2VjdA%3D%3D',
  'https://example.com/?id=1',
  ['_hsenc']
);

// --- No params / already clean ---
check(
  'no params, unchanged',
  'https://aqtechtools.com/store',
  'https://aqtechtools.com/store',
  []
);
check(
  'only functional params, unchanged byte-for-byte',
  'https://example.com/watch?v=abc123&t=42s',
  'https://example.com/watch?v=abc123&t=42s',
  []
);
check(
  'all params are trackers, bare URL left',
  'https://example.com/page?utm_source=a&fbclid=b',
  'https://example.com/page',
  ['utm_source', 'fbclid']
);

// --- Duplicates and case variations ---
check(
  'duplicate tracker params both removed',
  'https://example.com/?id=1&utm_source=a&utm_source=b',
  'https://example.com/?id=1',
  ['utm_source', 'utm_source']
);
check(
  'duplicate functional params kept',
  'https://example.com/?tag=a&tag=b&utm_medium=x',
  'https://example.com/?tag=a&tag=b',
  ['utm_medium']
);
check(
  'utm case variations',
  'https://example.com/?id=1&UTM_Source=a&UtM_MeDiUm=b',
  'https://example.com/?id=1',
  ['UTM_Source', 'UtM_MeDiUm']
);
check(
  'tracker case variation FBCLID',
  'https://example.com/?id=1&FBCLID=abc',
  'https://example.com/?id=1',
  ['FBCLID']
);
check(
  'tracker without value',
  'https://example.com/?id=1&gclid&utm_source',
  'https://example.com/?id=1',
  ['gclid', 'utm_source']
);
check(
  'empty value functional kept',
  'https://example.com/?q=&utm_source=x',
  'https://example.com/?q=',
  ['utm_source']
);

// --- Ports, subdomains, paths ---
check(
  'port and subdomain',
  'https://shop.example.com:8443/cart?session=keep&msclkid=drop',
  'https://shop.example.com:8443/cart?session=keep',
  ['msclkid']
);

// --- Invalid input ---
check('invalid: plain text', 'not a url', null);
check('invalid: empty string', '', null);
check('invalid: missing protocol', 'example.com/page?utm_source=x', null);
check('invalid: null input', null, null);
check('invalid: number input', 42, null);

// --- Report ---
for (const r of rows) {
  console.log((r.ok ? 'PASS' : 'FAIL') + '  ' + r.name);
  if (!r.ok) {
    console.log('      input:    ' + r.input);
    console.log('      expected: ' + r.expected);
    console.log('      got:      ' + r.got);
  }
}
console.log('\n' + pass + '/' + (pass + fail) + ' tests passed');
process.exit(fail === 0 ? 0 : 1);
