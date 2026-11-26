// Hand-in program for Ledger & Loam, a static household budget site. The site lives
// in app/ as plain HTML, CSS and ES modules: no build step, no remote references.
// This script copies app/ and the four real browser screenshots to the output
// directory, then asks the kit's own dossier builder to describe those bytes.
// Node 22+, standard library only. Outside the grader, MAKEFUN_OUTPUT_DIR is /output.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// Copy whole trees, never generate content at hand-in time. The two grading runs
// must write identical bytes, so the screenshots and the site are only copied.
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// These limits mirror the competition gate. Keeping them here means a build that
// would be refused by the gate is refused locally first, for a clear reason.
// text_max_bytes is the judge's source cap. The screenshot cap is four JPEGs of
// at most 256 KiB each. app_max_files and app_max_bytes are the site's own share
// of the output; the remaining entries and bytes go to screenshots and dossier.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

// The dossier is written from the copied files alone. Nothing reads the clock,
// the environment beyond the output path, or the network, so both graded runs
// produce the same bytes.

writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`wrote ${join(out, 'dossier.json')} (${Buffer.byteLength(dossier)} bytes)`);
