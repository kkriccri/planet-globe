// Generate multi-resolution Mac .iconset + .icns from build/icon.svg
// Usage: node build/make-icon.mjs
import sharp from 'sharp';
import { execSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const svgPath   = join(__dirname, 'icon.svg');
const iconsetDir = join(__dirname, 'icon.iconset');
const icnsPath  = join(__dirname, 'icon.icns');

const sizes = [
  { name: 'icon_16x16.png',      size: 16 },
  { name: 'icon_16x16@2x.png',   size: 32 },
  { name: 'icon_32x32.png',      size: 32 },
  { name: 'icon_32x32@2x.png',   size: 64 },
  { name: 'icon_128x128.png',    size: 128 },
  { name: 'icon_128x128@2x.png', size: 256 },
  { name: 'icon_256x256.png',    size: 256 },
  { name: 'icon_256x256@2x.png', size: 512 },
  { name: 'icon_512x512.png',    size: 512 },
  { name: 'icon_512x512@2x.png', size: 1024 },
];

if (existsSync(iconsetDir)) rmSync(iconsetDir, { recursive: true });
mkdirSync(iconsetDir, { recursive: true });

const svgBuf = readFileSync(svgPath);
for (const { name, size } of sizes) {
  await sharp(svgBuf)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(join(iconsetDir, name));
  console.log(`✓ ${name} (${size}x${size})`);
}

// Use macOS built-in iconutil to bundle the iconset into .icns
execSync(`iconutil -c icns "${iconsetDir}" -o "${icnsPath}"`, { stdio: 'inherit' });
console.log(`\n✓ Generated ${icnsPath}`);

// Also produce a 512x512 PNG for Linux/Windows and README use
await sharp(svgBuf)
  .resize(512, 512)
  .png()
  .toFile(join(__dirname, 'icon.png'));
console.log(`✓ Generated ${join(__dirname, 'icon.png')}`);
