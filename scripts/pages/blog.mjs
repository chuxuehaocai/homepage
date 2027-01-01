import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { commentsMarkup } from '../lib/comments.mjs';
import { formatPostTime } from '../lib/dates.mjs';
import { escapeAttribute, escapeHtml } from '../lib/html.mjs';
import { categoryIcons } from '../lib/posts.mjs';
import { outputDirectory, postPath } from '../lib/site.mjs';
import { icon, masthead } from './identity.mjs';
import { pageTemplate } from './layout.mjs';

function categoryIcon(category) {
  // WebKit drops gradient fills when <use> references an external SVG.
  return `<img class="post-icon" src="/art/notes/${categoryIcons.get(category)}.svg" alt="" width="80" height="80" />`;
}

function postCategory(category) {
  return `<span class="post-category">${categoryIcon(category)}${category}</span>`;
}

function categoryFilter() {
  const categories = Array.from(categoryIcons.keys());
  return `<div class="category-filter" role="radiogroup" aria-label="文章分类" hidden>
    <label><input type="radio" name="category" value="" checked />全部</label>
    ${categories.map(category => `<label>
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
    <time datetime="${escapeAttribute(post.iso)}">${escapeHtml(formatPostTime(post))}</time>
    <span data-views="${escapeAttribute(post.slug)}" hidden></span>
  </div>`;
}

function postCard(post) {
  const path = escapeAttribute(postPath(post));
  const keywords = [post.description, ...post.tags].join(' ').replaceAll('\n', ' ');
  return `<article class="post-card" data-search="${escapeAttribute(keywords)}">
    ${postCategory(post.category)}
    <div class="post-preview">
      <h2><a href="${path}">${escapeHtml(post.title)}</a></h2>
      <p>${escapeHtml(post.description).replaceAll('\n', '<br />')}</p>
    </div>
    ${postMeta(post)}
    ${icon('arrow')}
  </article>`;
}

function archivePage(posts) {
  return pageTemplate({
    title: '初雪的手记',
    description: '初雪的文章与随笔。',
    canonicalPath: '/blog/',
    content: `<main class="blog-page" aria-label="最近文章">
      ${masthead('blog', '文章', '文章')}
      <div class="collection-bar">
        ${categoryFilter()}
        <span class="result-count" role="status" data-unit="篇">${posts.length} 篇</span>
        <a href="/feed.xml">${icon('rss')}RSS</a>
      </div>
      ${posts.length ? `<div class="post-list">${posts.map(postCard).join('\n')}</div>` : '<p class="empty-state">暂无文章</p>'}
    </main>`,
  });
}

function articlePage(post) {
  return pageTemplate({
    title: post.title,
    description: post.description,
    canonicalPath: postPath(post),
    publishedTime: post.iso,
    content: `<main class="post-page">
      <article>
        <header class="post-header">
          ${postCategory(post.category)}
          <div>
            <h1>${escapeHtml(post.title)}</h1>
            ${postMeta(post)}
            ${tagsMarkup(post.tags)}
          </div>
          ${post.summary ? `<p class="post-summary">${escapeHtml(post.summary)}</p>` : ''}
        </header>
        <div class="post-content">${post.html}</div>
      </article>
      ${commentsMarkup()}
      <footer class="post-navigation"><a class="back-link" href="/blog/">${icon('arrow')} 返回列表</a></footer>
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
