import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { commentsMarkup } from '../lib/comments.mjs';
import { formatPostTime } from '../lib/dates.mjs';
import { escapeAttribute, escapeHtml } from '../lib/html.mjs';
import { outputDirectory, postPath } from '../lib/site.mjs';
import { pageTemplate } from './layout.mjs';

function tagsMarkup(tags) {
  if (!tags.length) return '';
  return `<div class="post-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>`;
}

function postMeta(post) {
  return `<div class="post-meta">
    <time datetime="${escapeAttribute(post.iso)}">${escapeHtml(formatPostTime(post))}</time>
    <span>${post.readingTime} 分钟阅读</span>
  </div>`;
}

function postCard(post) {
  const path = escapeAttribute(postPath(post));
  return `<article class="post-card">
    ${postMeta(post)}
    <h3 data-post-path="${path}"><a href="${path}">${escapeHtml(post.title)}</a></h3>
    <p>${escapeHtml(post.description)}</p>
    ${tagsMarkup(post.tags)}
  </article>`;
}

function archivePage(posts) {
  return pageTemplate({
    title: '初雪的手记',
    description: '初雪的文章与随笔。',
    canonicalPath: '/blog/',
    content: `<main class="blog-page">
      <header class="journal-cover">
        <div class="cover-caption">
          <h1>初雪的手记</h1>
          <a href="https://github.com/chuxuehaocai" class="author-handle">@chuxuehaocai</a>
        </div>
      </header>
      <section aria-labelledby="recent-posts">
        <div class="section-heading"><h2 id="recent-posts">最近文章</h2><span>${posts.length} 篇</span></div>
        ${posts.length ? `<div class="post-list">${posts.map(postCard).join('\n')}</div>` : '<p class="empty-state">还没有文章。</p>'}
      </section>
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
      <a class="back-link" href="/blog/">返回文章列表</a>
      <article>
        <header class="post-header">
          ${postMeta(post)}
          <h1 data-post-path="${escapeAttribute(postPath(post))}">${escapeHtml(post.title)}</h1>
          ${post.summary ? `<p class="post-summary">${escapeHtml(post.summary)}</p>` : ''}
          ${tagsMarkup(post.tags)}
        </header>
        <div class="post-content">${post.html}</div>
      </article>
      ${commentsMarkup()}
      <footer class="post-navigation"><a href="/blog/">所有文章</a></footer>
    </main>`,
  });
}

export async function writeBlog(posts) {
  const directory = join(outputDirectory, 'blog');
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), archivePage(posts));

  for (const post of posts) {
    const postDirectory = join(directory, post.slug);
    await mkdir(postDirectory, { recursive: true });
    await writeFile(join(postDirectory, 'index.html'), articlePage(post));
  }
}
