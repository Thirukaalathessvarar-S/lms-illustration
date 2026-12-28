// Lists the colours a source emoji uses and suggests a palette colour for each.
// The suggestion is only a starting point: check the preview and adjust covers.json by hand.
// Usage: node scripts/suggest-colours.mjs "Desktop computer"
import fs from 'node:fs';
import { loadPalette, sourcePath, colourUses } from './lib.mjs';

const palette = loadPalette();

function toHsl(hex) {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

// Same roles the 8 example covers use.
function suggest(hex) {
  const { h, s, l } = toHsl(hex);
  if (l > 0.9) return 'cream';
  if (l < 0.25) return 'slate';
  if (s < 0.15) return l > 0.7 ? 'sage' : 'slate';
  if (h >= 75 && h < 170) return 'green';
  if (h >= 170 && h < 290) return 'slate';
  if (h >= 40 && h < 75) return 'mustard';
  if (h >= 20 && h < 40) return l < 0.45 ? 'teak' : 'mustard';
  return 'teak';
}

for (const name of process.argv.slice(2)) {
  const file = sourcePath(name);
  if (!fs.existsSync(file)) {
    console.error(`Missing sources file for "${name}". Run: node scripts/fetch-emoji.mjs "${name}"`);
    process.exitCode = 1;
    continue;
  }
  const counts = {};
  for (const use of colourUses(fs.readFileSync(file, 'utf8'))) counts[use.colour] = (counts[use.colour] || 0) + 1;
  const colours = {};
  for (const hex of Object.keys(counts)) colours[hex] = suggest(hex);
  console.log(`"${name}" uses ${Object.keys(counts).length} colours (shape counts: ${JSON.stringify(counts)})`);
  console.log(`Suggested "colours" for covers.json:`);
  console.log(JSON.stringify(colours, null, 2));
  for (const [hex, key] of Object.entries(colours)) if (!palette[key]) console.error(`Unknown palette key ${key} for ${hex}`);
}
