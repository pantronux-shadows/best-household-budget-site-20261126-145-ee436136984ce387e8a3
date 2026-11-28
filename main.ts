// Tallyhouse: a household budget book, handed in.
//
// The site is app/ — plain static files with no build step, opened at app/index.html, drawn by its own
// ES modules and styled by its own stylesheet. This program does three things and nothing else:
// copy app/ and screenshots/ to the output directory, check the screenshots are whole PNGs or JPEGs
// within the gate's limits, and write dossier.json with the kit's own buildDossier so the scorer's
// rebuild matches byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Serve the site locally with `node serve.ts` and open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, mirrored so a bad hand-in fails here rather than at the scorer.
const SHOT_MAX_BYTES = 262144;
const SHOT_MIN_SHORT_SIDE = 360;
const SHOT_MAX_LONG_SIDE = 1280;
const SHOT_NAME = /^[A-Za-z0-9._-]{1,128}$/;

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

const startsWith = (bytes, magic) => magic.every((b, i) => bytes[i] === b);

/** A PNG's width and height, read from the IHDR chunk a whole PNG always opens with. */
function pngSize(bytes) {
  if (bytes.length < 24 || bytes.toString('latin1', 12, 16) !== 'IHDR') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/** A JPEG's width and height, read by walking its segments to the first start-of-frame. */
function jpegSize(bytes) {
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    const length = bytes.readUInt16BE(at + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
    }
    if (length < 2) return null;
    at += 2 + length;
  }
  return null;
}

/** Every screenshot, checked against the limits the gate applies, so a bad one is caught before it ships. */
function checkScreenshots(dir) {
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > 4) {
    throw new Error(`screenshots/: ${names.length} images, the gate wants 3 or 4`);
  }
  for (const name of names) {
    if (!SHOT_NAME.test(name)) throw new Error(`screenshots/${name}: a name is letters, digits and . _ -`);
    const path = join(dir, name);
    if (!statSync(path).isFile()) throw new Error(`screenshots/${name}: not a regular file`);
    const bytes = readFileSync(path);
    if (bytes.length > SHOT_MAX_BYTES) throw new Error(`screenshots/${name}: ${bytes.length} bytes, over ${SHOT_MAX_BYTES}`);
    const size = startsWith(bytes, PNG_MAGIC) ? pngSize(bytes) : startsWith(bytes, JPEG_MAGIC) ? jpegSize(bytes) : null;
    if (size === null) throw new Error(`screenshots/${name}: neither a whole PNG nor a whole JPEG`);
    const long = Math.max(size.width, size.height);
    const short = Math.min(size.width, size.height);
    if (long > SHOT_MAX_LONG_SIDE) throw new Error(`screenshots/${name}: ${size.width}x${size.height}, long side over ${SHOT_MAX_LONG_SIDE}`);
    if (short < SHOT_MIN_SHORT_SIDE) throw new Error(`screenshots/${name}: ${size.width}x${size.height}, short side under ${SHOT_MIN_SHORT_SIDE}`);
  }
  return names;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

const shotsFrom = join(here, 'screenshots');
if (!existsSync(shotsFrom)) throw new Error('screenshots/: no directory of screenshots of the running site');
const shots = checkScreenshots(shotsFrom);
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsFrom, join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: SHOT_MAX_BYTES },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Say what went out, so a run of this program reads as the hand-in it is.
const totals = dossier.toString('utf8').split('\n').find((line) => line.startsWith('Totals:')) ?? '';
process.stdout.write(`Tallyhouse: app/ + ${shots.length} screenshots -> ${out}\n${totals}\n`);
