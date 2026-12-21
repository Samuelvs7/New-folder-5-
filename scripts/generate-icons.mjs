// Minimal pure-Node PNG generator for crisp PWA icons (icon-192.png & icon-512.png)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createIconPng(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const cx = size / 2;
  const cy = size * 0.42;
  const badgeR = size * 0.22;
  const pad = size * 0.14;
  const corner = size * 0.18;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter byte
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      // Gradient navy blue background
      const t = (x + y) / (size * 2);
      let r = Math.round(11 + t * 9);
      let g = Math.round(58 + t * 25);
      let b = Math.round(130 + t * 51);
      let a = 255;

      // Inner rounded panel
      if (x > pad && x < size - pad && y > pad && y < size - pad) {
        const dx = Math.max(pad + corner - x, 0, x - (size - pad - corner));
        const dy = Math.max(pad + corner - y, 0, y - (size - pad - corner));
        if (dx * dx + dy * dy <= corner * corner) {
          r = Math.min(255, r + 14);
          g = Math.min(255, g + 16);
          b = Math.min(255, b + 18);
        }
      }

      // Gold circle emblem
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= badgeR) {
        r = 250;
        g = 204;
        b = 21;
      }
      // Inner blue ring accent
      if (dist <= badgeR * 0.52) {
        r = 11;
        g = 58;
        b = 130;
      }
      // Inner gold check/dot bar
      if (dist <= badgeR * 0.26) {
        r = 250;
        g = 204;
        b = 21;
      }

      // Clean white title bar + amber accent stripe representing exam text
      if (y > size * 0.72 && y < size * 0.79 && x > size * 0.22 && x < size * 0.78) {
        r = 255;
        g = 255;
        b = 255;
      }
      if (y > size * 0.82 && y < size * 0.86 && x > size * 0.30 && x < size * 0.70) {
        r = 253;
        g = 230;
        b = 138;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const outDir = path.resolve('public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon-192.png'), createIconPng(192));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), createIconPng(512));
console.log('Generated public/icon-192.png and public/icon-512.png');
