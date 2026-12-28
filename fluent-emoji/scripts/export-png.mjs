// Exports the still PNG copy (default 512 px, transparent background) of each cover SVG,
// and a preview sheet of all of them on the cream background.
// Needs @resvg/resvg-js: run "npm install" in this skill folder once.
// Usage: node scripts/export-png.mjs [dir-with-svgs] [width]
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { SKILL_DIR, loadPalette, escapeXml } from './lib.mjs';

const dir = path.resolve(process.argv[2] || path.join(SKILL_DIR, 'out'));
const width = Number(process.argv[3] || 512);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg') && !f.startsWith('_')).sort();
if (!files.length) throw new Error(`No cover SVGs in ${dir}. Run build-covers.mjs first.`);

// SMIL animation is ignored by resvg, so the PNG shows the resting frame.
const render = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w }, font: { loadSystemFonts: true } }).render().asPng();

for (const file of files) {
  const png = render(fs.readFileSync(path.join(dir, file), 'utf8'), width);
  fs.writeFileSync(path.join(dir, file.replace(/\.svg$/, '.png')), png);
  console.log(`Exported ${file.replace(/\.svg$/, '.png')} (${width}px)`);
}

// Preview sheet: 4 per row, cream background, title under each cover in slate.
const palette = loadPalette();
const cell = 200, columns = 4, rows = Math.ceil(files.length / columns);
let cells = '';
files.forEach((file, i) => {
  const x = (i % columns) * cell, y = Math.floor(i / columns) * cell;
  const svg = fs.readFileSync(path.join(dir, file), 'utf8');
  const title = (svg.match(/<title>([^<]*)<\/title>/) || [, file])[1];
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  cells += `<svg x="${x + 36}" y="${y + 16}" width="128" height="128" viewBox="0 0 128 128">${inner}</svg>`;
  cells += `<text x="${x + cell / 2}" y="${y + 176}" text-anchor="middle" font-family="sans-serif" font-size="15" fill="${palette.slate}">${escapeXml(title.replace(/&amp;/g, '&'))}</text>`;
});
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * cell}" height="${rows * cell}"><rect width="100%" height="100%" fill="${palette.cream}"/>${cells}</svg>`;
fs.writeFileSync(path.join(dir, '_preview-sheet.png'), render(sheet, columns * cell));
console.log('Exported _preview-sheet.png');
