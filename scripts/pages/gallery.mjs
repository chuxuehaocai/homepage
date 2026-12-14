import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { escapeAttribute, escapeHtml } from '../lib/html.mjs';
import { imageBankUrl, outputDirectory } from '../lib/site.mjs';
import { pageTemplate } from './layout.mjs';

const imageExtensions = new Set([
  '.avif',
  '.bmp',
  '.gif',
  '.jfif',
  '.jpeg',
  '.jpg',
  '.png',
  '.svg',
  '.webp',
]);

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';

  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let index = 0;

  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }

  return (value >= 10 ? Math.round(value) : value.toFixed(1)) + ' ' + units[index];
}

function imageCard(image) {
  const url = imageBankUrl + '/' + image.relativePath;
  const reference = '<img src="images/' + image.relativePath + '" alt="" align="center">';

  return '<figure class="image-card">' +
    '<a class="image-card-preview" href="' + escapeAttribute(url) + '">' +
    '<img data-src="' + escapeAttribute(url) + '" alt="' + escapeAttribute(image.relativePath) + '" loading="lazy" decoding="async" />' +
    '<noscript><img src="' + escapeAttribute(url) + '" alt="' + escapeAttribute(image.relativePath) + '" loading="lazy" /></noscript>' +
    '</a>' +
    '<figcaption>' +
    '<span class="image-card-name">' + escapeHtml(image.relativePath) + '</span>' +
    '<span class="image-card-meta">' + formatFileSize(image.size) + ' · ' + escapeHtml(url) + '</span>' +
    '<details><summary>引用代码</summary>' +
    '<code class="image-card-snippet">' + escapeHtml(reference) + '</code></details>' +
    '</figcaption>' +
    '</figure>';
}

export async function writeImageBankPage(images) {
  const pictures = images.filter((image) =>
    imageExtensions.has(('.' + image.name.split('.').pop()).toLowerCase()),
  );

  const list = pictures.length
    ? '<div class="image-bank">\n' + pictures.map(imageCard).join('\n') + '\n</div><script src="/gallery.js" defer></script>'
    : '<p class="empty-state">还没有图片。</p>';

  const content = `<main class="gallery-page">
    <header class="page-heading">
      <h1>图床</h1>
      <p>${pictures.length} 张图片</p>
    </header>
    ${list}
  </main>`;

  await mkdir(join(outputDirectory, 'images'), { recursive: true });
  await writeFile(
    join(outputDirectory, 'images', 'index.html'),
    pageTemplate({
      title: '图床',
      description: '博客的图片目录，按 /images/ 路径直接引用。',
      content,
      active: 'images',
      canonicalPath: '/images/',
    }),
  );
}
