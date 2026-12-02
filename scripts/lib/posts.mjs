import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { parseTimestamp, toZonedIso } from './dates.mjs';
import { renderMarkdown } from './markdown.mjs';
import { postsDirectory, projectRoot, warnings } from './site.mjs';

const publishTimesPath = join(postsDirectory, '.publish-times.json');
const refreshPublishTimes = /^(1|true|yes|refresh|force)$/i.test(
  String(process.env.PUBLISH_TIMES ?? '').trim(),
);

function parseScalar(value) {
  const trimmed = value.trim();

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }

  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  return trimmed;
}

function makeSlug(value) {
  const normalized = String(value)
    .normalize('NFKD')
    .replace(/\p{Mark}+/gu, '')
    .toLowerCase();
  const asciiSlug = normalized
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (asciiSlug) return asciiSlug;

  // File names made only of non-ASCII characters (e.g. 随笔.md) would otherwise
  // produce an empty slug, which joins to the blog root and overwrites index.html.
  return normalized
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

function deriveDescription(content, fallback) {
  for (const rawLine of String(content).split(/\r?\n/)) {
    let line = rawLine.trim();

    if (!line) continue;
    if (/^(#{1,6}\s|!\[|<|\||-{3,}|`{3})/.test(line)) continue;

    // 引用块里的文字照样可以当摘要，剥掉 > 标记即可。
    line = line.replace(/^(?:>\s?)+/, '').trim();

    const text = line
      .replace(/<[^>]*>/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (text) return truncateSummary(text, 120);
  }

  return fallback;
}

/** 摘要超过上限时按词边界截断，避免英文单词被切成半截。 */
function truncateSummary(text, limit) {
  if (text.length <= limit) return text;

  const cut = text.slice(0, limit);
  const boundary = cut.lastIndexOf(' ');
  const trimmed = boundary > limit * 0.6 ? cut.slice(0, boundary) : cut;

  return trimmed.replace(/[\s,，。.、:：;；-]+$/, '') + '…';
}

function parseFrontmatter(source, fileName) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);

  if (!match) {
    const body = source.trim();
    const heading = body.match(/^#\s+(.+)$/m);
    const title = heading?.[1]?.trim() || fileName.replace(/\.md$/, '');
    const content = body.replace(/^#\s+.+(?:\r?\n|$)/, '').trim();
    const slug = makeSlug(fileName.replace(/\.md$/, ''));

    if (!slug) {
      throw new Error('Post ' + fileName + ' has no usable slug; add a slug to its frontmatter');
    }

    return {
      title,
      description: deriveDescription(content, title),
      slug,
      tags: [],
      source: content || body,
      publishedAt: null,
    };
  }

  const metadata = {};

  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(':');
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();

    if (key === 'tags') {
      metadata.tags = value
        .replace(/^\[/, '')
        .replace(/\]$/, '')
        .split(',')
        .map((tag) => parseScalar(tag))
        .filter(Boolean);
      continue;
    }

    metadata[key] = parseScalar(value);
  }

  const slug = makeSlug(metadata.slug ?? fileName.replace(/\.md$/, ''));
  const body = source.slice(match[0].length).trim();

  if (!metadata.title || !slug) {
    throw new Error('Post ' + fileName + ' needs title and a valid slug');
  }

  return {
    ...metadata,
    title: String(metadata.title),
    summary: metadata.description ? String(metadata.description) : '',
    description: metadata.description
      ? String(metadata.description)
      : deriveDescription(body, String(metadata.title)),
    slug,
    tags: Array.isArray(metadata.tags) ? metadata.tags : [],
    source: body,
    publishedAt: metadata.date === undefined ? null : String(metadata.date),
  };
}

const gitOptions = { cwd: projectRoot, encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 };
// 默认 core.quotePath=true 会把中文文件名转义成 "\351\232\217..."，关掉才能直接比对文件名。
const gitPrefix = ['-c', 'core.quotePath=false'];

/**
 * CI 检出后文件的 mtime 会变成 checkout 时间，本地修改时间全部丢失。
 * 这时退回 git 里该文件最后一次提交的时间，仍然贴近「原 md 的修改时间」。
 */
function gitLastCommitTimes() {
  const result = spawnSync(
    'git',
    [...gitPrefix, 'log', '--format=%cI', '--name-only', '--', 'content/posts'],
    gitOptions,
  );

  if (result.error || result.status !== 0) return null;

  // 输出形如：<提交时间行> 换行 <文件路径行...>，每个提交只记一次，取最新（第一次出现）。
  const times = new Map();
  let current = null;

  for (const line of String(result.stdout ?? '').split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed) continue;

    if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
      const parsed = parseTimestamp(trimmed);
      current = parsed ? parsed.iso : null;
      continue;
    }

    if (!current) continue;

    const name = trimmed.split('/').pop();

    if (name && !times.has(name)) times.set(name, current);
  }

  return times;
}

/** 列出工作区里有未提交改动（含未跟踪）的 md，这些文件的 mtime 才是「真正的修改时间」。 */
function gitDirtyPosts() {
  const result = spawnSync(
    'git',
    [...gitPrefix, 'status', '--porcelain', '--', 'content/posts'],
    gitOptions,
  );

  if (result.error || result.status !== 0) return null;

  const dirty = new Set();

  for (const line of String(result.stdout ?? '').split(/\r?\n/)) {
    const path = line.slice(3).trim();
    if (!path) continue;

    // 重命名会写成 "old -> new"，取新路径。
    const target = path.includes(' -> ') ? path.split(' -> ').pop() : path;
    const name = target.split('/').pop();
    if (name) dirty.add(name);
  }

  return dirty;
}

async function readPublishTimes() {
  try {
    const parsed = JSON.parse(await readFile(publishTimesPath, 'utf8'));

    if (parsed && typeof parsed === 'object' && parsed.posts && typeof parsed.posts === 'object') {
      return parsed.posts;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      warnings.add('无法读取 .publish-times.json，将按 md 当前修改时间重新计算：' + error.message);
    }
  }

  return {};
}

async function writePublishTimes(entries) {
  const sorted = {};

  for (const name of Object.keys(entries).sort()) sorted[name] = entries[name];

  const payload = JSON.stringify({ version: 1, posts: sorted }, null, 2) + '\n';
  const previous = await readFile(publishTimesPath, 'utf8').catch(() => null);

  if (previous === payload) return;

  await writeFile(publishTimesPath, payload);
  console.log('Updated ' + relative(projectRoot, publishTimesPath));
}

function contentHash(text) {
  return createHash('sha256').update(text).digest('hex');
}

export async function readPosts() {
  const entries = await readdir(postsDirectory, { withFileTypes: true }).catch(() => []);
  const storedTimes = await readPublishTimes();
  const collectedTimes = {};
  const posts = [];
  const slugs = new Map();
  const commitTimes = gitLastCommitTimes();
  const dirtyPosts = gitDirtyPosts();

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;

    const filePath = join(postsDirectory, entry.name);
    const [rawSource, fileStats] = await Promise.all([readFile(filePath, 'utf8'), stat(filePath)]);
    const source = rawSource.replaceAll('\r\n', '\n');
    const post = parseFrontmatter(source, entry.name);
    const explicitTime = post.publishedAt ? parseTimestamp(post.publishedAt) : null;
    let publishTime = explicitTime;

    if (!publishTime) {
      const hash = contentHash(source);
      const stored = storedTimes[entry.name];
      // Older manifests hashed Windows checkouts before Git normalized line endings.
      const sameContent = stored && (stored.hash === hash || stored.hash === contentHash(source.replaceAll('\n', '\r\n')));
      let modified = toZonedIso(fileStats.mtime);

      if (!refreshPublishTimes && sameContent && Number.isFinite(Date.parse(stored.modified))) {
        modified = stored.modified;
      } else {
        const committed = commitTimes?.get(entry.name);
        const freshCheckout = !dirtyPosts?.has(entry.name) && Date.now() - fileStats.mtimeMs < 60_000;
        if (committed && freshCheckout && Date.parse(committed) < fileStats.mtimeMs) modified = committed;
      }

      collectedTimes[entry.name] = { hash, modified };
      publishTime = { instant: Date.parse(modified), iso: modified, dateOnly: false };
    }

    if (post.published === false || post.draft === true) continue;

    if (slugs.has(post.slug)) {
      throw new Error(
        'Posts ' + slugs.get(post.slug) + ' and ' + entry.name +
        ' both resolve to slug "' + post.slug + '"; set a distinct slug in the frontmatter',
      );
    }
    slugs.set(post.slug, entry.name);

    if (post.publishedAt && !explicitTime) {
      warnings.add('frontmatter 里的日期无法解析（' + entry.name + '）：' + post.publishedAt);
    }

    const plainSource = post.source
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<[^>]*>/g, ' ');
    const words = plainSource.trim().split(/\s+/).filter(Boolean).length;

    post.instant = publishTime.instant;
    post.iso = publishTime.iso;
    post.dateOnly = publishTime.dateOnly;
    post.publishTimeSource = explicitTime ? 'frontmatter' : 'file';
    post.readingTime = Math.max(1, Math.ceil(words / 260));
    post.html = renderMarkdown(post.source);
    posts.push(post);
  }

  await writePublishTimes(collectedTimes);

  return posts.sort((a, b) => b.instant - a.instant || String(a.title).localeCompare(String(b.title), 'zh-CN'));
}
