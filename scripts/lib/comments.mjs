import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { escapeAttribute } from './html.mjs';
import { postsDirectory, warnings } from './site.mjs';

// giscus 评论：仓库讨论区承担存储，这里只放定位信息。
const giscus = {
  repo: process.env.GISCUS_REPO ?? 'chuxuehaocai/homepage',
  repoId: process.env.GISCUS_REPO_ID ?? 'R_kgDOTTfsLQ',
  category: process.env.GISCUS_CATEGORY ?? 'Announcements',
  categoryId: process.env.GISCUS_CATEGORY_ID ?? '',
  mapping: process.env.GISCUS_MAPPING ?? 'pathname',
  inputPosition: process.env.GISCUS_INPUT_POSITION ?? 'top',
  lang: process.env.GISCUS_LANG ?? 'zh-CN',
};

// giscus 分类 id 解析成功后写进这个文件，之后的构建（包括 CI）就不用再联网查。
const giscusCachePath = join(postsDirectory, '.giscus.json');
// 线上没配好评论就整段不渲染，避免把安装说明暴露给访客；`npm run dev` 时才保留提示。
const showGiscusSetupHint = process.argv.includes('--dev');

export function commentsMarkup() {
  // 线上没配好时干脆不渲染，避免把安装提示暴露给访客；本地预览才给提示。
  if (!giscus.categoryId && !showGiscusSetupHint) return '';

  const attributes = [
    ['data-giscus', ''],
    ['data-repo', giscus.repo],
    ['data-repo-id', giscus.repoId],
    ['data-category', giscus.category],
    ['data-category-id', giscus.categoryId],
    ['data-mapping', giscus.mapping],
    ['data-input-position', giscus.inputPosition],
    ['data-lang', giscus.lang],
  ]
    .map(([key, value]) => (value ? ' ' + key + '="' + escapeAttribute(value) + '"' : ' ' + key + '=""'))
    .join('');

  return '<section class="post-comments" aria-labelledby="post-comments-title">\n' +
    '  <div class="section-heading"><h2 id="post-comments-title">评论</h2>' +
    '<span>由 GitHub Discussions 提供</span></div>\n' +
    '  <div class="giscus-mount"' + attributes + '></div>\n' +
    '  <noscript><p class="comments-setup">评论需要启用 JavaScript。</p></noscript>\n' +
    '</section>';
}

/**
 * giscus 需要 Discussion 分类的 node id，这个 id 只能通过它自己的接口查。
 * 解析结果会缓存到 content/posts/.giscus.json，之后的构建不再依赖网络；
 * 仓库装好 giscus App 之前取不到，就退回占位提示，不影响构建。
 */
async function readGiscusCache() {
  if (giscus.categoryId) return;

  try {
    const cached = JSON.parse(await readFile(giscusCachePath, 'utf8'));

    if (cached?.repo === giscus.repo && typeof cached.categoryId === 'string' && cached.categoryId) {
      giscus.categoryId = cached.categoryId;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      warnings.add('无法读取 .giscus.json，将重新查询 giscus 分类：' + error.message);
    }
  }
}

async function writeGiscusCache() {
  if (!giscus.categoryId) return;

  const payload = JSON.stringify(
    { repo: giscus.repo, category: giscus.category, categoryId: giscus.categoryId },
    null,
    2,
  ) + '\n';
  const previous = await readFile(giscusCachePath, 'utf8').catch(() => null);

  if (previous !== payload) await writeFile(giscusCachePath, payload);
}

export async function resolveGiscusCategory() {
  await readGiscusCache();
  if (giscus.categoryId) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(
      'https://giscus.app/api/discussions/categories?repo=' + encodeURIComponent(giscus.repo),
      { signal: controller.signal },
    );

    if (!response.ok) throw new Error('HTTP ' + response.status);

    const data = await response.json();
    const categories = Array.isArray(data.categories) ? data.categories : [];
    const match =
      categories.find((entry) => entry.name === giscus.category) ?? categories[0];

    if (match?.id) {
      giscus.categoryId = match.id;
      console.log('giscus category: ' + match.name + ' (' + match.id + ')');
      await writeGiscusCache();
      return;
    }

    throw new Error('分类列表为空');
  } catch (error) {
    warnings.add(
      '未能自动解析 giscus 分类 id（' + error.message + '）。' +
      '到 https://github.com/apps/giscus 给仓库安装 App，' +
      '或在构建时提供 GISCUS_CATEGORY_ID，评论区就会正常加载。',
    );
  } finally {
    clearTimeout(timer);
  }
}
