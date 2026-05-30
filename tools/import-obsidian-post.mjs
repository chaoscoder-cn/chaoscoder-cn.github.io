import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = path.join(repoRoot, 'source', '_posts');

function slugify(input) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function splitFrontMatter(markdown) {
  if (!markdown.startsWith('---')) {
    return { frontMatter: '', body: markdown };
  }

  const end = markdown.indexOf('\n---', 3);
  if (end === -1) {
    return { frontMatter: '', body: markdown };
  }

  return {
    frontMatter: markdown.slice(3, end).trim(),
    body: markdown.slice(end + 4).replace(/^\r?\n/, '')
  };
}

function readScalar(frontMatter, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = frontMatter.match(new RegExp(`^${escaped}:\\s*(.*)$`, 'm'));
  return match ? match[1].trim().replace(/^['"]|['"]$/g, '') : '';
}

function readList(frontMatter, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = frontMatter.match(new RegExp(`^${escaped}:\\s*\\r?\\n((?:\\s+-\\s+.*\\r?\\n?)*)`, 'm'));
  if (!block) return [];

  return block[1]
    .split(/\r?\n/)
    .map(line => line.trim().replace(/^-\s+/, '').trim())
    .filter(Boolean);
}

function normalizeObsidianImages(markdown) {
  const withSpaces = markdown.replace(/\t/g, '  ');
  const withImages = withSpaces.replace(/!\[\[([^|\]\n]+)(?:\|[^\]\n]+)?\]\]/g, (_match, target) => {
    const filename = target.trim();
    return `![](./${encodeURI(filename)})`;
  });

  return withImages
    .replace(/([^\s\n])\$\$/g, '$1\n$$')
    .replace(/\$\$([^\s\n])/g, '$$\n$1')
    .replace(/([^\s\n])\$\$/g, '$1\n$$');
}

async function copyDirectory(source, destination) {
  try {
    await fs.access(source);
  } catch {
    return false;
  }

  await fs.mkdir(destination, { recursive: true });
  for (const entry of await fs.readdir(source, { withFileTypes: true })) {
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await copyDirectory(from, to);
    } else if (entry.isFile()) {
      await fs.copyFile(from, to);
    }
  }

  return true;
}

async function main() {
  const [sourceArg, slugArg] = process.argv.slice(2);
  if (!sourceArg) {
    console.error('Usage: npm run import:obsidian -- <obsidian-md-path> [slug]');
    process.exit(1);
  }

  const sourcePath = path.resolve(sourceArg);
  const raw = await fs.readFile(sourcePath, 'utf8');
  const { frontMatter, body } = splitFrontMatter(raw);

  const title = path.basename(sourcePath, '.md').replace(/^\d+[_-]?/, '');
  const slug = slugArg || slugify(title) || slugify(path.basename(sourcePath, '.md'));
  const createdAt = readScalar(frontMatter, '创建时间') || readScalar(frontMatter, 'created') || new Date().toISOString().slice(0, 10);
  const tags = readList(frontMatter, 'tags');

  const destinationMarkdown = path.join(postsDir, `${slug}.md`);
  const destinationAssets = path.join(postsDir, slug);
  const sourceDir = path.dirname(sourcePath);
  const vaultRoot = sourcePath.includes(`${path.sep}obsidian${path.sep}`)
    ? sourcePath.slice(0, sourcePath.indexOf(`${path.sep}obsidian${path.sep}`) + `${path.sep}obsidian`.length)
    : '';
  const attachmentDir = vaultRoot
    ? path.join(vaultRoot, 'Attachment', path.relative(vaultRoot, sourceDir), path.basename(sourcePath, '.md'))
    : '';

  const renderedFrontMatter = [
    '---',
    `title: ${title}`,
    `date: ${createdAt}`,
    `创建时间: ${createdAt}`,
    'categories:',
    '  - 图形学',
    '  - 软光栅',
    'tags:',
    ...tags.map(tag => `  - ${tag}`),
    'math: true',
    'mermaid: true',
    '---',
    ''
  ].join('\n');

  await fs.mkdir(postsDir, { recursive: true });
  await fs.writeFile(destinationMarkdown, renderedFrontMatter + normalizeObsidianImages(body), 'utf8');

  if (attachmentDir) {
    await copyDirectory(attachmentDir, destinationAssets);
  }

  console.log(`Imported ${sourcePath}`);
  console.log(`Post: ${destinationMarkdown}`);
  if (attachmentDir) {
    console.log(`Assets: ${destinationAssets}`);
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
