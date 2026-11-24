#!/usr/bin/env node
// Generates the PWA icons (a receipt on a green tile) as PNGs with no image dependencies.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

function png(size, maskable) {
  const GREEN = [14, 77, 58], AMBER = [245, 166, 35], PAPER = [255, 252, 245], INK = [14, 77, 58];
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const pad = maskable ? 0.22 : 0.16;
  const inRound = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  };
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      let c = maskable || inRound(u, v, 0, 0, 1, 1, 0.2) ? GREEN : [255, 255, 255];
      const x0 = pad + 0.1, x1 = 1 - pad - 0.1, y0 = pad, y1 = 1 - pad;
      if (inRound(u, v, x0, y0, x1, y1, 0.04)) {
        c = PAPER;
        const lines = [0.3, 0.42, 0.54];
        for (const l of lines) {
          const ly = y0 + (y1 - y0) * l;
          if (Math.abs(v - ly) < 0.022 && u > x0 + 0.07 && u < x1 - 0.07) c = INK;
        }
        const ty = y0 + (y1 - y0) * 0.75;
        if (Math.abs(v - ty) < 0.04 && u > x0 + 0.07 && u < x1 - 0.07) c = AMBER;
      }
      raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync("public/icons", { recursive: true });
writeFileSync("public/icons/icon-192.png", png(192, false));
writeFileSync("public/icons/icon-512.png", png(512, false));
writeFileSync("public/icons/maskable-512.png", png(512, true));
writeFileSync("public/icons/apple-touch-icon.png", png(180, true));
console.log("icons written to public/icons");
