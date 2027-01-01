import { hash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { outputDirectory, postPath, siteUrl } from '../scripts/lib/site.mjs';

const manifest = join(outputDirectory, 'blog', 'slugs.json');
const namespace = new URL(siteUrl).hostname;
const recent = new Map();
const pendingReads = new Map();

async function fetchCount(slug, increment) {
  // Abacus 的键只接受至多 64 个 ASCII 字符，中文路径也使用同一规则。
  const key = hash('sha256', postPath({ slug }));
  const operation = increment ? 'hit' : 'get';
  const response = await fetch(`https://abacus.jasoncameron.dev/${operation}/${namespace}/${key}`, {
    signal: AbortSignal.timeout(4000),
    cache: 'no-store',
  });
  const data = await response.json();
  const missing = !increment && response.status === 404 && data.error === 'Key not found';
  const count = missing ? 0 : data.value;
  if ((!response.ok && !missing) || !Number.isSafeInteger(count) || count < 0) {
    throw new Error('Invalid view count response: ' + response.status);
  }

  // 先发出的列表查询可能在阅读请求之后返回，避免旧结果覆盖新计数。
  const latest = Math.max(count, recent.get(slug)?.count ?? 0);
  recent.set(slug, { count: latest, expires: Date.now() + 15_000 });
  return latest;
}

async function viewCount(slug, increment) {
  const cached = recent.get(slug);
  // 本地和预览部署只在当前进程内计数。
  if (process.env.VERCEL_ENV !== 'production') {
    const count = (cached?.count ?? 0) + Number(increment);
    recent.set(slug, { count });
    return count;
  }

  // 仅合并列表查询，每次阅读都由计数服务原子递增。
  if (increment) return fetchCount(slug, true);
  if (cached?.expires > Date.now()) return cached.count;
  if (!pendingReads.has(slug)) {
    const read = fetchCount(slug, false).finally(() => pendingReads.delete(slug));
    pendingReads.set(slug, read);
  }
  return pendingReads.get(slug);
}

export default async function views(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  const increment = request.method === 'POST';
  if (!increment && request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET, POST' }).end();
    return;
  }

  const site = request.headers['sec-fetch-site'];
  if (increment && site && site !== 'same-origin') {
    response.writeHead(403).end();
    return;
  }

  let slugs;
  try {
    slugs = JSON.parse(await readFile(manifest, 'utf8'));
  } catch {
    response.writeHead(503).end();
    return;
  }
  const slug = new URL(request.url, 'http://localhost').searchParams.get('slug');
  if (increment && !slugs.includes(slug)) {
    response.writeHead(404).end();
    return;
  }

  const requested = increment ? [slug] : slugs;
  const results = await Promise.allSettled(requested.map(post => viewCount(post, increment)));
  const counts = {};
  for (const [index, result] of results.entries()) {
    if (result.status === 'fulfilled') counts[requested[index]] = result.value;
  }
  if (requested.length && !Object.keys(counts).length) {
    response.writeHead(503).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(counts));
}
