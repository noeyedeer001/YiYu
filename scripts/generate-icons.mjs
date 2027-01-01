import { renderIconRGBA } from './mark.mjs';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = process.cwd();
const buildDir = path.join(root, 'build');
const publicDir = path.join(root, 'public');
fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let j = 0; j < 8; j++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePNG(size, rgba, height = size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function encodeICO(pngEntries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(pngEntries.length, 4);

  const dirEntries = [];
  let offset = 6 + pngEntries.length * 16;
  for (const { size, png } of pngEntries) {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size;
    entry[1] = size >= 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bit count
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngEntries.map((e) => e.png)]);
}

function encodeICNS(pngEntries) {
  // Apple ICNS modern PNG-backed chunk types (supported macOS 10.7+)
  const typeBySize = {
    16: 'icp4',
    32: 'icp5',
    64: 'icp6',
    128: 'ic07',
    256: 'ic08',
    512: 'ic09',
    1024: 'ic10',
  };
  const chunks = [];
  for (const { size, png } of pngEntries) {
    const type = typeBySize[size];
    if (!type) continue;
    const hdr = Buffer.alloc(8);
    hdr.write(type, 0, 4, 'ascii');
    hdr.writeUInt32BE(png.length + 8, 4);
    chunks.push(hdr, png);
  }
  const body = Buffer.concat(chunks);
  const fileHdr = Buffer.alloc(8);
  fileHdr.write('icns', 0, 4, 'ascii');
  fileHdr.writeUInt32BE(body.length + 8, 4);
  return Buffer.concat([fileHdr, body]);
}

const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256, 512, 1024];
const entries = sizes.map((size) => ({
  size,
  png: encodePNG(size, renderIconRGBA(size)),
}));

const png256 = entries.find((e) => e.size === 256).png;
const png512 = entries.find((e) => e.size === 512).png;
const ico = encodeICO(entries.filter((e) => e.size <= 256));
const icns = encodeICNS(entries);

fs.writeFileSync(path.join(buildDir, 'icon.png'), png512);
fs.writeFileSync(path.join(buildDir, 'icon.ico'), ico);
fs.writeFileSync(path.join(buildDir, 'icon.icns'), icns);
fs.writeFileSync(path.join(publicDir, 'icon.png'), png256);

console.log(
  `Generated icons: build/icon.png (${png512.length}B), build/icon.ico (${ico.length}B), build/icon.icns (${icns.length}B), public/icon.png (${png256.length}B)`
);

for (const state of ['idle', 'focus', 'rest', 'paused']) {
  const pixels = renderIconRGBA(32, state === 'idle' ? undefined : state);
  fs.writeFileSync(path.join(buildDir, 'tray-' + state + '.png'), encodePNG(32, pixels));
}

if (process.argv.includes('--preview')) {
  const width = 800, height = 270;
  const sheet = Buffer.alloc(width * height * 4, 255);
  for (let i=0;i<width*height;i++){
    const tone=i>=width*216 ? 30 : 247;
    sheet.fill(tone,i*4,i*4+3);
  }
  const put = (x,y,w,c,state) => {
    const icon=renderIconRGBA(w,state,c);
    for (let i=0;i<w*w;i++) {
      const j=(x+i%w+(y+Math.floor(i/w))*width)*4;
      const alpha=icon[i*4+3]/255;
      for(let k=0;k<3;k++) sheet[j+k]=icon[i*4+k]*alpha+sheet[j+k]*(1-alpha);
    }
  };
  ['dusk','jade','frost','plum'].forEach((c,i)=>{
    const x=200*i+100;
    put(x-68,19,136,c);
    put(x-43,171,32,c); put(x+1,175,24,c);put(x+37,179,16,c);
    [undefined,'focus','paused','rest'].forEach((state,j)=>put(x-58+j*31,231,23,c,state));
  });
  fs.writeFileSync('docs/assets/icon-options.png',encodePNG(width,sheet,height));
}
