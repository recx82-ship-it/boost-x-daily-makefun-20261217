// Boost-x daily entry, 17 December 2026 edition.
// The four quote-posts live in POSTS.json; this validator checks
// their shape and copies the list out for the scorer.
// Play code carried by every post: makefun-pipeline-marmot-abacus

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const account = "rexibeh8";
const pattern = new RegExp(`^https://x\\.com/${account}/status/\\d+$`);
const inputDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const inputPath = join(inputDir, "POSTS.json");

function fail(message: string): never {
  console.error(`boost-x entry invalid: ${message}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(inputPath, "utf8"));
} catch {
  fail(`cannot read ${inputPath}`);
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail("POSTS.json must be an object");
}
const keys = Object.keys(data as Record<string, unknown>);
if (keys.length !== 1 || keys[0] !== "posts") {
  fail(`POSTS.json must hold only "posts", found ${keys.join(", ")}`);
}

const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts)) fail("posts must be an array");
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}

const unique = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") fail("every post must be a string URL");
  if (!pattern.test(post)) fail(`not an @${account} status URL: ${post}`);
  if (unique.has(post)) fail(`duplicate post listed: ${post}`);
  unique.add(post);
}

mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "POSTS.json");
copyFileSync(inputPath, outputPath);

console.log(`Validated ${posts.length} quote-posts by @${account}`);
for (const post of posts) console.log(`- ${post}`);
console.log(`Wrote ${outputPath}`);
