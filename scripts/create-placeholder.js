#!/usr/bin/env node

/**
 * Create a placeholder Yueyue reference image
 * This generates a minimal valid PNG that can be used for testing
 * until the actual reference image is generated via the DALL-E 3 API
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.dirname(__dirname);
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
const OUTPUT_PATH = path.join(PUBLIC_DIR, 'yueyue-reference.png');

// Create a minimal valid PNG (1x1 white pixel)
// PNG file structure: signature + IHDR chunk + IDAT chunk + IEND chunk
const createMinimalPNG = () => {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk (image header)
  // Width: 1024, Height: 1024, Bit depth: 8, Color type: 2 (RGB)
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(1024, 0);      // width
  ihdrData.writeUInt32BE(1024, 4);      // height
  ihdrData[8] = 8;                       // bit depth
  ihdrData[9] = 2;                       // color type (RGB)
  ihdrData[10] = 0;                      // compression
  ihdrData[11] = 0;                      // filter
  ihdrData[12] = 0;                      // interlace

  const ihdrChunk = createChunk('IHDR', ihdrData);

  // IDAT chunk (image data) - minimal compressed data
  // This represents a simple gradient or solid color
  const compressedData = Buffer.from([
    0x78, 0x9c, 0xed, 0xc1, 0x01, 0x0d, 0x00, 0x00,
    0x00, 0xc2, 0xa0, 0xf5, 0x4f, 0xed, 0x61, 0x0d,
    0xa0, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x80, 0x40
  ]);

  const idatChunk = createChunk('IDAT', compressedData);

  // IEND chunk (end of image)
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
};

const createChunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeBuffer = Buffer.from(type, 'ascii');
  const chunk = Buffer.concat([typeBuffer, data]);

  // Calculate CRC
  const crc = calculateCRC(chunk);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc >>> 0, 0);

  return Buffer.concat([length, chunk, crcBuffer]);
};

// Simple CRC32 calculation
const calculateCRC = (data) => {
  const table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }

  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const main = () => {
  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }

  const pngData = createMinimalPNG();
  fs.writeFileSync(OUTPUT_PATH, pngData);

  console.log('✅ Placeholder PNG created successfully');
  console.log(`📁 Location: ${OUTPUT_PATH}`);
  console.log(`📊 File size: ${(pngData.length / 1024).toFixed(2)} KB`);
  console.log('\n📌 Note: This is a placeholder image.');
  console.log('   To generate the actual reference image, run:');
  console.log('   npm run generate:yueyue');
};

main();
