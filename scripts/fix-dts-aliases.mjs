import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

async function collectDts(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectDts(full)));
    } else if (entry.name.endsWith('.d.ts')) {
      files.push(full);
    }
  }
  return files;
}

function toRelative(fromFile, aliasPath) {
  const target = path.join(dist, aliasPath.replace(/\/+$/, ''));
  const fromDir = path.dirname(fromFile);
  let rel = path.relative(fromDir, target).split(path.sep).join('/');
  if (!rel.startsWith('.')) {
    rel = `./${rel}`;
  }
  return rel;
}

function fixSpecifiers(content, fromFile) {
  const rewrite = (match, prefix, quote, aliasPath) => {
    return `${prefix}${quote}${toRelative(fromFile, aliasPath)}${quote}`;
  };
  return content
    .replace(/(\bfrom\s*)(['"])@\/([^'"]+)\2/g, rewrite)
    .replace(/(\bimport\s*\(\s*)(['"])@\/([^'"]+)\2/g, rewrite)
    .replace(/(\bimport\s+)(['"])@\/([^'"]+)\2/g, rewrite);
}

const files = await collectDts(dist);
let changed = 0;
const unresolved = [];

for (const file of files) {
  const source = await readFile(file, 'utf8');
  const fixed = fixSpecifiers(source, file);
  if (fixed !== source) {
    await writeFile(file, fixed, 'utf8');
    changed += 1;
  }
  if (/(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])@\//.test(fixed)) {
    unresolved.push(path.relative(root, file));
  }
}

if (unresolved.length) {
  console.error(`Unresolved @/ specifiers in:\n${unresolved.join('\n')}`);
  process.exit(1);
}

console.log(`fix-dts-aliases: updated ${changed} of ${files.length} .d.ts files`);
