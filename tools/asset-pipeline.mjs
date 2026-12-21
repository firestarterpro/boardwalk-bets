import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const manifestPath = join(root, 'public', 'assets', 'slots.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const [command = 'help', slotId, sourceArgument] = process.argv.slice(2);

function listSlots() {
  for (const [id, slot] of Object.entries(manifest.slots)) {
    const state = slot.status.padEnd(22);
    const dimensions = `${slot.targetDimensions[0]}x${slot.targetDimensions[1]}`.padEnd(10);
    process.stdout.write(`${id.padEnd(34)} ${dimensions} ${state} ${slot.src ?? '(empty)'}\n`);
  }
}

// Reads the pixel size from a PNG or JPG header. Returns null for anything else.
function readImageSize(path) {
  const data = readFileSync(path);
  if (data.length > 24 && data.readUInt32BE(0) === 0x89504e47) return [data.readUInt32BE(16), data.readUInt32BE(20)];
  if (data.length > 4 && data.readUInt16BE(0) === 0xffd8) {
    for (let at = 2; at + 9 < data.length && data[at] === 0xff; at += 2 + data.readUInt16BE(at + 2)) {
      const marker = data[at + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [data.readUInt16BE(at + 7), data.readUInt16BE(at + 5)];
    }
  }
  return null;
}

function help() {
  process.stdout.write('Boardwalk Bets asset slots\n\n');
  process.stdout.write('  node tools/asset-pipeline.mjs list\n');
  process.stdout.write('  node tools/asset-pipeline.mjs stage <slot-id> <source-image>\n\n');
  process.stdout.write('Staging copies the image into the matching public/assets/ subfolder, updates slots.json, and preserves the source file.\n');
}

if (command === 'list') {
  listSlots();
} else if (command === 'stage') {
  const slot = manifest.slots[slotId];
  if (!slot) throw new Error(`Unknown asset slot: ${slotId ?? '(missing)'}`);
  if (!sourceArgument) throw new Error('Provide the source image path.');
  const sourcePath = resolve(sourceArgument);
  if (!existsSync(sourcePath)) throw new Error(`Source image not found: ${sourcePath}`);
  const extension = extname(sourcePath).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp', '.svg'].includes(extension)) throw new Error('Use a PNG, JPG, WebP, or SVG source image.');
  // Reel symbols draw at about 60 px and every one is stored for offline play, so a full-size master must be shrunk first.
  const size = readImageSize(sourcePath);
  const [targetWidth, targetHeight] = slot.targetDimensions;
  const oversized = size && (size[0] > targetWidth || size[1] > targetHeight);
  if (oversized && slotId.includes('.sym.')) {
    throw new Error(`${basename(sourcePath)} is ${size[0]}x${size[1]}. Resize reel symbols to ${targetWidth}x${targetHeight} before staging ${slotId}. Nothing was changed.`);
  }
  const safeName = slotId.replace(/[^a-z0-9-]/gi, '-');
  const subFolder = slotId.startsWith('cabinet.') ? 'cabinets'
    : slotId.startsWith('theme.') ? `themes/${slotId.split('.')[1]}`
    : slotId.startsWith('tennessee.') ? 'themes/tennessee'
    : slotId.startsWith('portrait.') ? 'characters/portraits'
    : slotId.startsWith('walk.') ? 'characters/walking'
    : slotId.startsWith('brawl.') ? 'characters/brawl'
    : slotId.startsWith('world.') ? 'world'
    : 'story';
  const outputDirectory = join(root, 'public', 'assets', ...subFolder.split('/'));
  const outputName = `${safeName}${extension}`;
  const outputPath = join(outputDirectory, outputName);
  mkdirSync(outputDirectory, { recursive: true });
  copyFileSync(sourcePath, outputPath);
  slot.src = `/assets/${subFolder}/${outputName}`;
  slot.status = 'staged';
  slot.provenance = `Staged from ${basename(sourcePath)}; source retained outside generated slot.`;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  process.stdout.write(`Staged ${slotId} -> ${slot.src}\n`);
  process.stdout.write(`Expected dimensions: ${slot.targetDimensions[0]}x${slot.targetDimensions[1]} (image was copied without resizing).\n`);
  if (oversized) process.stdout.write(`WARNING: the image is ${size[0]}x${size[1]}, larger than this slot needs. Resize it and stage again to keep the offline download small.\n`);
  process.stdout.write('Bump the service-worker cache version when releasing the updated asset set.\n');
} else {
  help();
}
