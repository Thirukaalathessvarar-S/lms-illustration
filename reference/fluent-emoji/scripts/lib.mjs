// Shared helpers for the fluent-emoji cover scripts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCES_DIR = path.join(SKILL_DIR, 'sources');

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadPalette() {
  return readJson(path.join(SKILL_DIR, 'palette.json')).colours;
}

// "Desktop computer" -> "desktop_computer" (the file name Fluent Emoji uses)
export function emojiFileStem(emojiName) {
  return emojiName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

export function sourcePath(emojiName) {
  return path.join(SOURCES_DIR, `${emojiFileStem(emojiName)}_flat.svg`);
}

// Every colour written in an SVG as fill, stroke or stop-color.
export function colourUses(svgText) {
  return [...svgText.matchAll(/\b(fill|stroke|stop-color)="(#[0-9A-Fa-f]{3,8})"/g)].map((m) => ({
    attribute: m[1],
    colour: m[2].toUpperCase(),
  }));
}

export function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
