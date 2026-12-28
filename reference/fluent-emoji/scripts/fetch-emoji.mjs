// Downloads Fluent Emoji "Flat" SVGs into sources/.
// Usage: node scripts/fetch-emoji.mjs "Desktop computer" "Paintbrush" ...
// With no names, fetches every emoji named in covers.json that is not in sources/ yet.
import fs from 'node:fs';
import path from 'node:path';
import { SKILL_DIR, SOURCES_DIR, readJson, emojiFileStem, sourcePath } from './lib.mjs';

const BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets';

let names = process.argv.slice(2);
if (names.length === 0) {
  const { covers } = readJson(path.join(SKILL_DIR, 'covers.json'));
  names = [...new Set(covers.flatMap((cover) => cover.parts.map((part) => part.emoji)))].filter(
    (name) => !fs.existsSync(sourcePath(name)),
  );
}

fs.mkdirSync(SOURCES_DIR, { recursive: true });
let failed = 0;
for (const name of names) {
  const url = `${BASE}/${encodeURIComponent(name)}/Flat/${emojiFileStem(name)}_flat.svg`;
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`Not found: "${name}" (${response.status}). Check the folder name at github.com/microsoft/fluentui-emoji/tree/main/assets`);
    failed += 1;
    continue;
  }
  const text = await response.text();
  if (/Gradient/.test(text)) console.warn(`Note: "${name}" uses a gradient; map its stop-color values too.`);
  fs.writeFileSync(sourcePath(name), text);
  console.log(`Saved sources/${path.basename(sourcePath(name))}`);
}
process.exit(failed ? 1 : 0);
