import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { commentsMarkup } from '../lib/comments.mjs';
import { formatPostTime, siteTimeZone } from '../lib/dates.mjs';
import { escapeAttribute, escapeHtml } from '../lib/html.mjs';
import { categoryIcons } from '../lib/posts.mjs';
import { outputDirectory, postPath, sourceDirectory } from '../lib/site.mjs';
import { icon, masthead } from './identity.mjs';
import { pageTemplate, siteHeader } from './layout.mjs';

function categoryIcon(category) {
  // WebKit drops gradient fills when <use> references an external SVG.
  return `<img class="post-icon" src="/art/notes/${categoryIcons.get(category)}.svg" alt="" width="80" height="80" />`;
}

function postCategory(category) {
  return `<span class="post-category" data-i18n>${categoryIcon(category)}${category}</span>`;
}

function categoryFilter() {
  const categories = Array.from(categoryIcons.keys());
  return `<div class="category-filter" role="radiogroup" aria-label="文章分类" data-i18n hidden>
    <label data-i18n><input type="radio" name="category" value="" checked />全部</label>
    ${categories.map(category => `<label data-i18n>
      <input type="radio" name="category" value="${category}" />
      ${categoryIcon(category)}${category}
    </label>`).join('\n')}
  </div>`;
}

function tagsMarkup(tags) {
  if (!tags.length) return '';
  return `<div class="post-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>`;
}

function postMeta(post) {
  return `<div class="post-meta">
    <time datetime="${escapeAttribute(post.iso)}" data-time-zone="${escapeAttribute(siteTimeZone)}"${post.dateOnly ? ' data-date-only' : ''}>${escapeHtml(formatPostTime(post))}</time>
    <span data-views="${escapeAttribute(post.slug)}" hidden></span>
  </div>`;
}

function postCard(post) {
  const path = escapeAttribute(postPath(post));
  const keywords = [post.description, ...post.tags].join(' ').replaceAll('\n', ' ');
  return `<article class="post-card" data-category="${escapeAttribute(post.category)}" data-search="${escapeAttribute(keywords)}">
    ${postCategory(post.category)}
    <div class="post-preview" lang="zh-CN">
      <h2><a href="${path}">${escapeHtml(post.title)}</a></h2>
      <p>${escapeHtml(post.description).replaceAll('\n', '<br />')}</p>
    </div>
    ${postMeta(post)}
    ${icon('arrow')}
  </article>`;
}

function latestPosts(posts) {
  if (!posts.length) return '';

  const links = posts.slice(0, 2).map(post =>
    `<a href="${escapeAttribute(postPath(post))}" lang="zh-CN">
              ${categoryIcon(post.category)}
              ${escapeHtml(post.title)} ${icon('arrow')}
            </a>`,
  );
  return `<nav class="essays" aria-labelledby="latest-title">
            <h3 id="latest-title" data-i18n>最新文章</h3>
            ${links.join('\n            ')}
          </nav>`;
}

export async function writeHome(posts) {
  const template = await readFile(join(sourceDirectory, 'index.html'), 'utf8');
  const html = template
    .replace('<!-- site-header -->', () => siteHeader('home'))
    .replace('<!-- latest-posts -->', () => latestPosts(posts));
  await writeFile(join(outputDirectory, 'index.html'), html);
}

function archivePage(posts) {
  return pageTemplate({
    title: '初雪的手记',
    description: '初雪的文章与随笔。',
    canonicalPath: '/blog/',
    content: `<main class="blog-page" aria-label="最近文章" data-i18n>
      ${masthead('blog', '文章', '文章')}
      <div class="collection-bar">
        ${categoryFilter()}
        <span class="result-count" role="status" data-unit="posts">${posts.length} 篇</span>
        <a href="/feed.xml">${icon('rss')}RSS</a>
      </div>
      ${posts.length ? `<div class="post-list">${posts.map(postCard).join('\n')}</div>` : '<p class="empty-state" data-i18n>暂无文章</p>'}
    </main>`,
  });
}

function tableOfContents(headings) {
  if (!headings.length) return '';

  const topLevel = Math.min(...headings.map(heading => heading.level));
  const entries = headings.map(({ id, level, label }) =>
    `<a href="#${id}" data-depth="${level - topLevel}" lang="zh-CN">${label}</a>`,
  );
  return `<button class="toc-trigger" type="button" popovertarget="post-toc" aria-label="文章目录" data-i18n hidden>
      ${icon('list')}${icon('close')}
    </button>
    <nav id="post-toc" aria-label="文章目录" data-i18n>
      <div class="toc-title" data-i18n>${icon('list')} 目录</div>
      <div class="toc-links">
        <a href="#post-top" aria-current="location" data-i18n>文章开头</a>
        ${entries.join('\n        ')}
      </div>
    </nav>
    <script type="module" src="/toc.js"></script>`;
}

function articlePage(post) {
  return pageTemplate({
    title: post.title,
    description: post.description,
    canonicalPath: postPath(post),
    publishedTime: post.iso,
    content: `<main class="post-page">
      <div class="post-column">
        <article>
          <header class="post-header" id="post-top" tabindex="-1">
            ${postCategory(post.category)}
            <div>
              <h1 lang="zh-CN">${escapeHtml(post.title)}</h1>
              ${postMeta(post)}
              ${tagsMarkup(post.tags)}
            </div>
            ${post.summary ? `<p class="post-summary" lang="zh-CN">${escapeHtml(post.summary)}</p>` : ''}
          </header>
          <div class="post-content" lang="zh-CN">${post.html}</div>
        </article>
        ${commentsMarkup()}
        <footer class="post-navigation"><a class="back-link" href="/blog/" data-i18n>${icon('arrow')} 返回列表</a></footer>
      </div>
      ${tableOfContents(post.headings)}
    </main>`,
  });
}

export async function writeBlog(posts) {
  const directory = join(outputDirectory, 'blog');
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), archivePage(posts));
  await writeFile(join(directory, 'slugs.json'), JSON.stringify(posts.map(post => post.slug)));

  for (const post of posts) {
    const postDirectory = join(directory, post.slug);
    await mkdir(postDirectory, { recursive: true });
    await writeFile(join(postDirectory, 'index.html'), articlePage(post));
  }
}
