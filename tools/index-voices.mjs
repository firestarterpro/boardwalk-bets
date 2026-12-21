import { readdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../public/assets/voices/', import.meta.url);
const files = readdirSync(dir).filter(name => name.endsWith('.ogg')).map(name => name.slice(0, -4)).sort();
writeFileSync(new URL('../public/src/audio/voice-files.js', import.meta.url), 'export const voiceFiles = new Set(' + JSON.stringify(files, null, 2) + ');\n');
writeFileSync(new URL('../public/assets/voices/manifest.json', import.meta.url), JSON.stringify(files));
console.log('Indexed ' + files.length + ' voice clips');
