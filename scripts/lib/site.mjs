import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const sourceDirectory = join(projectRoot, 'public');
export const outputDirectory = join(projectRoot, 'dist');
export const postsDirectory = join(projectRoot, 'content', 'posts');
// 图床目录：和 Markdown 文件同级，`images/x.jpg` 这种相对写法在编辑器里也能直接预览。
export const imageBankDirectory = join(postsDirectory, 'images');

const FALLBACK_SITE_URL = 'https://naominet.dev';
const LOCAL_SITE_URL = 'http://localhost:4173';
export const siteUrl = resolveSiteUrl();
export const imageBankUrl = '/images';
export const warnings = new Set();

/**
 * 文章 URL 路径。中文 slug（如 "随笔"）必须是百分号编码的，
 * 否则 RSS 阅读器、部分客户端会把它当成非法 URI 直接拒收。
 */
export function postPath(post) {
  return '/blog/' + post.slug.split('/').map(encodeURIComponent).join('/') + '/';
}

function normalizeSiteUrl(value) {
  const text = String(value ?? '').trim();

  if (!text) return null;

  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : 'https://' + text;

  try {
    const url = new URL(withScheme);

    if (!url.hostname) return null;

    return (url.origin + url.pathname).replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function resolveSiteUrl() {
  // 1) 显式设置优先。
  const explicit = normalizeSiteUrl(process.env.SITE_URL);
  if (explicit) return explicit;

  // 2) 部署平台自带的正式域名，省掉手动配置这一步。
  const platformCandidates = [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
    process.env.CF_PAGES_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
  ];

  for (const candidate of platformCandidates) {
    const resolved = normalizeSiteUrl(candidate);

    if (resolved && !isLocalHost(resolved)) {
      console.log('Site URL from deployment platform: ' + resolved);
      return resolved;
    }
  }

  // 3) 正式域名兜底；本地跑 dev/preview 才退回 localhost。
  const isLocalBuild = !process.env.CI && !process.env.VERCEL && !process.env.NETLIFY;

  if (isLocalBuild && process.argv.includes('--local')) return LOCAL_SITE_URL;

  return FALLBACK_SITE_URL;
}

function isLocalHost(url) {
  try {
    const host = new URL(url).hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return false;
  }
}
