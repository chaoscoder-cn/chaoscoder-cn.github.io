'use strict';

const createdKeys = ['创建时间', 'created', 'created_at'];
const updatedKeys = ['修改时间', 'updated', 'updated_at'];

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;

  const raw = String(value).trim();
  if (!raw) return null;

  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? `${raw} 00:00:00`
    : raw;
  const date = new Date(normalized.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date;
}

function firstDate(data, keys) {
  for (const key of keys) {
    const date = parseDate(data[key]);
    if (date) return date;
  }
  return null;
}

function formatDate(date) {
  const pad = value => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join('-');
}

function normalizeObsidianImages(content) {
  const withSpaces = content
    .replace(/\t/g, '  ')
    .split(/\r?\n/)
    .map(line => line.replace(/^ {4,}((?:[-*+]|\d+[.)])\s+)/, '  $1'))
    .join('\n');
  const withImages = withSpaces.replace(/!\[\[([^|\]\n]+)(?:\|[^\]\n]+)?\]\]/g, (_match, target) => {
    const filename = target.trim();
    return `![](./${encodeURI(filename)})`;
  });

  return withImages
    .replace(/([^\s\n])\$\$/g, (_match, prefix) => `${prefix}\n$$`)
    .replace(/\$\$([^\s\n])/g, (_match, suffix) => `$$\n${suffix}`)
    .replace(/([^\s\n])\$\$/g, (_match, prefix) => `${prefix}\n$$`);
}

hexo.extend.filter.register('before_post_render', data => {
  const createdAt = firstDate(data, createdKeys);
  const updatedAt = firstDate(data, updatedKeys);

  if (createdAt && !data.date) data.date = formatDate(createdAt);
  if (updatedAt && !data.updated) data.updated = formatDate(updatedAt);

  if (typeof data.content === 'string') {
    data.content = normalizeObsidianImages(data.content);
  }

  return data;
});
