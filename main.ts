// Entry program for a make.fun boost-posts bounty.
// The real entry is the set of X posts listed in POSTS.json; this program
// simply hands that list to the grader by copying it into the output folder.

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

try {
  copyFileSync(join(sourceDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
} catch (error) {
  console.error('Could not copy POSTS.json:', (error as Error).message);
  process.exit(1);
}

console.log('POSTS.json copied to output.');
