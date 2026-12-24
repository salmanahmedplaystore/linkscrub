// Regenerates extension/icons/*.png from embedded base64.
// Icons are stored as text so the repository stays text-only.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const iconsDir = join(root, 'extension', 'icons');
mkdirSync(iconsDir, { recursive: true });

const ICONS = {
  'icon16.png':
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACoklEQVR4nH2TS2hVZxSFv/2fc8/J' +
    'vblXGxWiAXvBaKKhNqmt0RaxHVj6wIogiEgSyEywDgRp0YmvUghCnbST0KJVwVEHlYKINLZa2joo' +
    'tqUdKE4SMVoQY173cf7H7uBCfSVdsIZ7r7XX3lsASh8PDpAkh/GhjKoBhDlgRNRpCCaOR/H+6PSn' +
    'X56R0oHBPkmis6oKzs9VB4CIMFuv01payLTLcBqIPf1GvRvSzEI18zjPfFTrWFoocmLbbvq7N/rY' +
    'BfBuyOB8m9Yy1PtIneN5Nhq4ekb7C0voLbfTW26PihhCZtukuGenzuv7CeTiiInpKd7q6ubmvbv8' +
    'M/WIYtpErP8zNygigogwNVlBgnLt7z/JpynNUYy3lhjn5g0tMhHOOmYqFTa80k3Pmk5GfrnO6Pg9' +
    'klwOVInnSj42EZWshq1WSEtF9vbt4u1Nr5NlGWs7VnJo6CQusxgRYrXuKVVjDJMTD+gor+DD97az' +
    'umsVD/Oeby99z9o1HSxuaUFCQK1DjXnsQERw3lGvVBh4Zyuf79lPKV8A4OvrI/Su72ZBWuDEF8PM' +
    'Ts3QlCQE7xoZiBictRTzeU4fPM6uN7fw1/0xci6ls9TKGxteZfjSBU6dOs/DR5MU8nm8tQg0HHh1' +
    '5ES4+MlnrGxbzslvzrO5Zx0vLX2Rn+/c5Mi5r7h8+QeSNKGQJITMgoACsbiAtXWWtS5jfWcXN27f' +
    'YvDdD6hUq7z/0T5G/viNrJZRKORBIdQzGq+igGB8ZsfTKMedsTF/7PQwbYsW891PP/Jy/w4uXr2C' +
    'cfqfarAWbZy116CotePStOm1PmJzlhCo1ao0F5qZnZkhThLSNMX7Z9esIKZhwmm/ADRt7BkgNocj' +
    'pWy9N7k4kqCKBn36sRVFCBgzigtHa7/+fuZfTWdU3Kfe0dIAAAAASUVORK5CYII=',
  'icon48.png':
    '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' +
    'qus2vuPrNv8HvriqDDH+O6gAAAAASUVORK5CYII=',
  'icon128.png':
    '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',
};

for (const [name, b64] of Object.entries(ICONS)) {
  writeFileSync(join(iconsDir, name), Buffer.from(b64, 'base64'));
  console.log('wrote extension/icons/' + name);
}
