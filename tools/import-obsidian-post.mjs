import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = path.join(repoRoot, 'source', '_posts');
const usedSlugs = new Set();

function slugify(input) {
  return input
    .replace(/C\+\+/gi, 'CPP')
    .replace(/C#/gi, 'CSharp')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function cleanTitle(sourcePath) {
  return path
    .basename(sourcePath, '.md')
    .replace(/^\d+[\s._-]*/, '')
    .trim();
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

function stripQuotes(value) {
  return value.trim().replace(/^['"]|['"]$/g, '').trim();
}

function readScalar(frontMatter, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = frontMatter.match(new RegExp(`^${escaped}:\\s*(.*)$`, 'm'));
  return match ? stripQuotes(match[1]) : '';
}

function readList(frontMatter, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = frontMatter.match(new RegExp(`^${escaped}:\\s*\\r?\\n((?:\\s+-\\s+.*\\r?\\n?)*)`, 'm'));
  if (block) {
    return block[1]
      .split(/\r?\n/)
      .map(line => stripQuotes(line.trim().replace(/^-\s+/, '')))
      .filter(Boolean);
  }

  const scalar = readScalar(frontMatter, key);
  if (!scalar) return [];
  if (scalar.startsWith('[') && scalar.endsWith(']')) {
    return scalar
      .slice(1, -1)
      .split(',')
      .map(stripQuotes)
      .filter(Boolean);
  }
  return [scalar];
}

function formatDate(date) {
  const pad = value => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join('-');
}

function normalizeDate(raw, fallbackDate) {
  if (raw) {
    const value = String(raw).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

    const parsed = new Date(value.replace(' ', 'T'));
    if (!Number.isNaN(parsed.getTime())) return formatDate(parsed);
  }

  return formatDate(fallbackDate);
}

function normalizeOptionalDate(raw) {
  if (!raw) return '';
  return normalizeDate(raw, new Date());
}

function findVaultRoot(sourcePath) {
  const marker = `${path.sep}obsidian${path.sep}`;
  const index = sourcePath.toLowerCase().indexOf(marker.toLowerCase());
  if (index === -1) return '';
  return sourcePath.slice(0, index + marker.length - 1);
}

function inferCategories(sourcePath, vaultRoot) {
  if (!vaultRoot) return [];

  const relativeDir = path.relative(vaultRoot, path.dirname(sourcePath));
  const parts = relativeDir.split(path.sep).filter(Boolean);
  const start = parts[0] === '学习' ? 1 : 0;
  return parts.slice(start).filter(part => part !== 'Attachment');
}

function uniqueSlug(baseSlug, categories) {
  let slug = baseSlug || 'post';

  if (usedSlugs.has(slug)) {
    const prefix = categories.length ? slugify(categories.join('-')) : '';
    slug = prefix ? `${prefix}-${baseSlug}` : baseSlug;
  }

  let candidate = slug;
  let count = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${slug}-${count}`;
    count += 1;
  }

  usedSlugs.add(candidate);
  return candidate;
}

function normalizeObsidianLinks(markdown) {
  return markdown.replace(/\[\[([^|\]\n]+)(?:\|([^\]\n]+))?\]\]/g, (_match, target, label) => {
    if (label) return label.trim();
    const [page, heading] = target.split('#');
    return (heading || path.basename(page, path.extname(page))).trim();
  });
}

function normalizeListIndent(markdown) {
  return markdown
    .split(/\r?\n/)
    .map(line => line.replace(/^ {4,}((?:[-*+]|\d+[.)])\s+)/, '  $1'))
    .join('\n');
}

function normalizeObsidianImages(markdown) {
  const withSpaces = normalizeListIndent(markdown.replace(/\t/g, '  '));
  const withImages = withSpaces.replace(/!\[\[([^|\]\n]+)(?:\|[^\]\n]+)?\]\]/g, (_match, target) => {
    const filename = target.trim();
    return `![](./${encodeURI(filename)})`;
  });

  return normalizeObsidianLinks(withImages)
    .replace(/([^\s\n])\$\$/g, (_match, prefix) => `${prefix}\n$$`)
    .replace(/\$\$([^\s\n])/g, (_match, suffix) => `$$\n${suffix}`)
    .replace(/([^\s\n])\$\$/g, (_match, prefix) => `${prefix}\n$$`);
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

function renderList(name, values) {
  if (!values.length) return `${name}:`;
  return [ `${name}:`, ...values.map(value => `  - ${value}`) ].join('\n');
}

async function importPost(sourceArg) {
  const sourcePath = path.resolve(sourceArg);
  const raw = await fs.readFile(sourcePath, 'utf8');
  const stat = await fs.stat(sourcePath);
  const { frontMatter, body } = splitFrontMatter(raw);

  const title = cleanTitle(sourcePath);
  const vaultRoot = findVaultRoot(sourcePath);
  const categories = inferCategories(sourcePath, vaultRoot);
  const tags = readList(frontMatter, 'tags');
  const createdAt = normalizeDate(
    readScalar(frontMatter, '创建时间') || readScalar(frontMatter, 'created') || readScalar(frontMatter, 'date'),
    stat.birthtime && !Number.isNaN(stat.birthtime.getTime()) ? stat.birthtime : stat.mtime
  );
  const updatedAt = normalizeOptionalDate(readScalar(frontMatter, '修改时间') || readScalar(frontMatter, 'updated'));
  const slug = uniqueSlug(slugify(title) || slugify(path.basename(sourcePath, '.md')), categories);

  const destinationMarkdown = path.join(postsDir, `${slug}.md`);
  const destinationAssets = path.join(postsDir, slug);
  const attachmentDir = vaultRoot
    ? path.join(vaultRoot, 'Attachment', path.relative(vaultRoot, path.dirname(sourcePath)), path.basename(sourcePath, '.md'))
    : '';

  const renderedFrontMatter = [
    '---',
    `title: ${title}`,
    `date: ${createdAt}`,
    `创建时间: ${createdAt}`,
    ...(updatedAt ? [`updated: ${updatedAt}`] : []),
    renderList('categories', categories),
    renderList('tags', tags),
    'math: true',
    'mermaid: true',
    '---',
    ''
  ].join('\n');

  await fs.mkdir(postsDir, { recursive: true });
  await fs.writeFile(destinationMarkdown, renderedFrontMatter + normalizeObsidianImages(body), 'utf8');

  const copiedAssets = attachmentDir ? await copyDirectory(attachmentDir, destinationAssets) : false;

  return {
    sourcePath,
    destinationMarkdown,
    destinationAssets: copiedAssets ? destinationAssets : '',
    title,
    slug,
    categories
  };
}

async function main() {
  const args = process.argv.slice(2).filter(Boolean);
  if (!args.length) {
    console.error('Usage: npm run import:obsidian -- <obsidian-md-path> [more-md-paths...]');
    process.exit(1);
  }

  for (const sourceArg of args) {
    const result = await importPost(sourceArg);
    console.log(`Imported: ${result.title}`);
    console.log(`  Source: ${result.sourcePath}`);
    console.log(`  Post: ${result.destinationMarkdown}`);
    if (result.destinationAssets) console.log(`  Assets: ${result.destinationAssets}`);
    if (result.categories.length) console.log(`  Categories: ${result.categories.join(' > ')}`);
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
