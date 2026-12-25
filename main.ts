// Entry program for a make.fun boost-posts bounty.
// The real entry is the set of X posts listed in POSTS.json; this program
// validates that list, then hands it to the grader by copying it into the
// output folder. Node 22 stdlib only, no network access.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const sourcePath = join(sourceDir, 'POSTS.json');

function fail(message: string): never {
  console.error(`Invalid POSTS.json: ${message}`);
  process.exit(1);
}

// 1. Read and parse POSTS.json.
let raw: string;
try {
  raw = readFileSync(sourcePath, 'utf8');
} catch (error) {
  fail(`could not read ${sourcePath}: ${(error as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw!);
} catch (error) {
  fail(`not valid JSON: ${(error as Error).message}`);
}

// 2. Validate shape: { posts: string[] } with 1-4 X status URLs.
if (typeof data !== 'object' || data === null || Array.isArray(data)) {
  fail('top level must be an object like {"posts": [...]}');
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('"posts" must be an array of X status URLs');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`"posts" must contain 1-4 URLs, found ${posts.length}`);
}

if (new Set(posts).size !== posts.length) {
  fail('"posts" must not contain duplicate URLs');
}

const statusUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== 'string' || !statusUrl.test(post)) {
    fail(
      `each post must match https://x.com/<handle>/status/<id>, got: ${JSON.stringify(post)}`,
    );
  }
}

// 3. Valid: copy to the output folder for the grader.
mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(sourcePath, join(outputDir, 'POSTS.json'));
} catch (error) {
  console.error('Could not copy POSTS.json:', (error as Error).message);
  process.exit(1);
}

console.log(`POSTS.json validated (${posts.length} posts) and copied to output.`);
