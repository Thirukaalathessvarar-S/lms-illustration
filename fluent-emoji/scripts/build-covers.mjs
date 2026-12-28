// Builds every cover in covers.json into out/<slug>.svg (animated).
// Each part is a Fluent Emoji Flat SVG, recoloured to the palette and placed on a 128x128 canvas.
// Parts with "float": true get the slow up-and-down float (SMIL, plays inside <img>).
// The build stops if any colour in a cover is not in palette.json.
// Usage: node scripts/build-covers.mjs [out-dir] [slug ...]
import fs from 'node:fs';
import path from 'node:path';
import { SKILL_DIR, readJson, loadPalette, sourcePath, colourUses, escapeXml } from './lib.mjs';

const palette = loadPalette();
const allowed = new Set(Object.values(palette).map((hex) => hex.toUpperCase()));
const config = readJson(path.join(SKILL_DIR, 'covers.json'));
const [outArg, ...slugs] = process.argv.slice(2);
const outDir = path.resolve(outArg || path.join(SKILL_DIR, 'out'));
fs.mkdirSync(outDir, { recursive: true });

function floatTag({ distance, seconds }) {
  return `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${distance};0 0" dur="${seconds}s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>`;
}

function recolouredInner(part, slug) {
  const file = sourcePath(part.emoji);
  if (!fs.existsSync(file)) throw new Error(`${slug}: missing ${path.basename(file)}. Run: node scripts/fetch-emoji.mjs "${part.emoji}"`);
  const source = fs.readFileSync(file, 'utf8');
  const match = source.match(/^<svg[^>]*viewBox="0 0 32 32"[^>]*>\n?([\s\S]*)<\/svg>\s*$/);
  if (!match) throw new Error(`${slug}: ${path.basename(file)} is not a 32x32 Fluent Emoji Flat SVG`);
  const map = {};
  for (const [from, key] of Object.entries(part.colours)) {
    if (!palette[key]) throw new Error(`${slug}: "${key}" is not a palette colour (use ${Object.keys(palette).join(', ')})`);
    map[from.toUpperCase()] = palette[key];
  }
  return match[1].replace(/\b(fill|stroke|stop-color)="(#[0-9A-Fa-f]{3,8})"/g, (whole, attribute, hex) => {
    const to = map[hex.toUpperCase()];
    if (!to) throw new Error(`${slug}: "${part.emoji}" uses ${hex} with no palette colour in covers.json. Run suggest-colours.mjs`);
    return `${attribute}="${to}"`;
  });
}

function buildCover(cover) {
  const size = config.size;
  const title = escapeXml(cover.title);
  let body = '';
  for (const part of cover.parts) {
    const placed = `<svg x="${part.x}" y="${part.y}" width="${part.size}" height="${part.size}" viewBox="0 0 32 32">\n${recolouredInner(part, cover.slug)}</svg>`;
    body += part.float ? `<g>${floatTag(config.float)}${placed}</g>` : placed;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" role="img" aria-label="${title}">\n<title>${title}</title>\n${body}\n</svg>\n`;
  const offPalette = colourUses(svg).filter((use) => !allowed.has(use.colour));
  if (offPalette.length) throw new Error(`${cover.slug}: off-palette colours ${[...new Set(offPalette.map((u) => u.colour))].join(', ')}`);
  if (/Gradient|<image|<text/.test(svg)) throw new Error(`${cover.slug}: gradients, images and text are not allowed in a cover`);
  return svg;
}

const covers = slugs.length ? config.covers.filter((cover) => slugs.includes(cover.slug)) : config.covers;
if (slugs.length && covers.length !== slugs.length) throw new Error(`Unknown slug in: ${slugs.join(', ')}`);
for (const cover of covers) {
  fs.writeFileSync(path.join(outDir, `${cover.slug}.svg`), buildCover(cover));
  console.log(`Built ${cover.slug}.svg`);
}
