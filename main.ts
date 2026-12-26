// Boost X entry (Node 22, standard library only).
// The entry is the four public posts listed in POSTS.json, each quoting a
// different recent @makefunai post. This program validates the list shape
// and copies it to the output directory for the house to read.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsPath = join(botDir, 'POSTS.json');

const parsed: unknown = JSON.parse(readFileSync(postsPath, 'utf8'));
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  console.error('POSTS.json must list between 1 and 4 post addresses');
  process.exit(1);
}

const seen = new Set<string>();
let account: string | null = null;
for (const post of posts) {
  const match = typeof post === 'string'
    ? /^https:\/\/x\.com\/([^/]+)\/status\/\d+$/.exec(post)
    : null;
  if (!match) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  if (account === null) account = match[1];
  if (match[1] !== account) {
    console.error(`posts must come from one account, saw ${account} and ${match[1]}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post address: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, 'POSTS.json'));
console.log(`handed in ${posts.length} posts`);
