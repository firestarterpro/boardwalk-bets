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

function help() {
  process.stdout.write('Boardwalk Bets asset slots\n\n');
  process.stdout.write('  node tools/asset-pipeline.mjs list\n');
  process.stdout.write('  node tools/asset-pipeline.mjs stage <slot-id> <source-image>\n\n');
  process.stdout.write('Staging copies the image under public/assets/production, updates slots.json, and preserves the source file.\n');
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
  const safeName = slotId.replace(/[^a-z0-9-]/gi, '-');
  const outputDirectory = join(root, 'public', 'assets', 'production');
  const outputName = `${safeName}${extension}`;
  const outputPath = join(outputDirectory, outputName);
  mkdirSync(outputDirectory, { recursive: true });
  copyFileSync(sourcePath, outputPath);
  slot.src = `/assets/production/${outputName}`;
  slot.status = 'staged';
  slot.provenance = `Staged from ${basename(sourcePath)}; source retained outside generated slot.`;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  process.stdout.write(`Staged ${slotId} -> ${slot.src}\n`);
  process.stdout.write(`Expected dimensions: ${slot.targetDimensions[0]}x${slot.targetDimensions[1]} (image was copied without resizing).\n`);
  process.stdout.write('Bump the service-worker cache version when releasing the updated asset set.\n');
} else {
  help();
}
