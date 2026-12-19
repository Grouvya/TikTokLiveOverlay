const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, 'assets');
const SIZES = [16, 24, 32, 48, 64, 128, 256];

const ICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1A1C28"/>
      <stop offset="100%" stop-color="#0B0C12"/>
    </linearGradient>
    <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#25F4EE"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#FE2C55"/>
    </linearGradient>
    <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="glowPink" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Rounded squircle app background -->
  <rect x="24" y="24" width="464" height="464" rx="112" fill="url(#bg)" stroke="url(#borderGrad)" stroke-width="14"/>

  <!-- Cyan glitch-offset chat bubble -->
  <path d="M138 148 H356 C382 148 402 168 402 194 V308 C402 334 382 354 356 354 H228 L160 404 V354 H138 C112 354 92 334 92 308 V194 C92 168 112 148 138 148 Z"
        fill="none" stroke="#25F4EE" stroke-width="24" stroke-linejoin="round" filter="url(#glowCyan)" opacity="0.95"/>

  <!-- Pink glitch-offset chat bubble -->
  <path d="M156 164 H374 C400 164 420 184 420 210 V324 C420 350 400 370 374 370 H246 L178 420 V370 H156 C130 370 110 350 110 324 V210 C110 184 130 164 156 164 Z"
        fill="none" stroke="#FE2C55" stroke-width="24" stroke-linejoin="round" filter="url(#glowPink)" opacity="0.95"/>

  <!-- Crisp white main chat bubble -->
  <path d="M147 156 H365 C391 156 411 176 411 202 V316 C411 342 391 362 365 362 H237 L169 412 V362 H147 C121 362 101 342 101 316 V202 C101 176 121 156 147 156 Z"
        fill="#131520" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>

  <!-- Chat comment lines inside bubble -->
  <rect x="154" y="218" width="144" height="24" rx="12" fill="#25F4EE"/>
  <rect x="154" y="264" width="204" height="24" rx="12" fill="#FFFFFF" opacity="0.92"/>
  <rect x="154" y="306" width="112" height="20" rx="10" fill="#FE2C55"/>

  <!-- Live red dot badge -->
  <circle cx="396" cy="116" r="34" fill="#FE2C55" stroke="#0B0C12" stroke-width="12"/>
  <circle cx="396" cy="116" r="12" fill="#FFFFFF"/>
</svg>
`.trim();

function buildIco(pngEntries) {
  // Standard ICO header: 6 bytes + 16 bytes per directory entry + raw PNG bytes
  const count = pngEntries.length;
  const headerSize = 6 + count * 16;
  let offset = headerSize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(count, 4);

  const chunks = [header];

  pngEntries.forEach(({ size, data }, idx) => {
    const entryOffset = 6 + idx * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entryOffset); // Width (0 = 256)
    header.writeUInt8(size >= 256 ? 0 : size, entryOffset + 1); // Height (0 = 256)
    header.writeUInt8(0, entryOffset + 2); // Color palette
    header.writeUInt8(0, entryOffset + 3); // Reserved
    header.writeUInt16LE(1, entryOffset + 4); // Color planes
    header.writeUInt16LE(32, entryOffset + 6); // Bits per pixel
    header.writeUInt32LE(data.length, entryOffset + 8); // Image data size
    header.writeUInt32LE(offset, entryOffset + 12); // Offset
    offset += data.length;
    chunks.push(data);
  });

  return Buffer.concat(chunks);
}

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(path.join(ASSETS_DIR, 'icon.svg'), ICON_SVG, 'utf8');

  const win = new BrowserWindow({
    width: 512,
    height: 512,
    show: false,
    frame: false,
    transparent: true,
    webPreferences: { offscreen: true },
  });

  const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;overflow:hidden;">${ICON_SVG}</body></html>`;
  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  await new Promise((r) => setTimeout(r, 250));

  const fullImage = await win.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
  fs.writeFileSync(path.join(ASSETS_DIR, 'icon.png'), fullImage.resize({ width: 512, height: 512 }).toPNG());

  const pngEntries = SIZES.map((size) => ({
    size,
    data: fullImage.resize({ width: size, height: size, quality: 'best' }).toPNG(),
  }));

  const icoBuffer = buildIco(pngEntries);
  fs.writeFileSync(path.join(ASSETS_DIR, 'icon.ico'), icoBuffer);

  console.log('Generated assets/icon.svg, assets/icon.png, assets/icon.ico');
  app.quit();
});
