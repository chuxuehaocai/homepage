import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { escapeHtml } from '../lib/html.mjs';
import { outputDirectory, postPath, siteUrl } from '../lib/site.mjs';

export async function writeFeed(posts) {
  const feedUrl = siteUrl + '/feed.xml';
  const rssItems = posts.map((post) =>
    '\n    <item>\n' +
    '      <title>' + escapeHtml(post.title) + '</title>\n' +
    '      <link>' + siteUrl + postPath(post) + '</link>\n' +
    '      <guid isPermaLink="true">' + siteUrl + postPath(post) + '</guid>\n' +
    '      <pubDate>' + new Date(post.instant).toUTCString() + '</pubDate>\n' +
    '      <category>' + escapeHtml(post.category) + '</category>\n' +
    '      <description>' + escapeHtml(post.description) + '</description>\n' +
    '    </item>'
  ).join('');

  await writeFile(
    join(outputDirectory, 'feed.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n' +
    '<channel>\n' +
    '  <title>初雪的手记</title>\n' +
    '  <link>' + siteUrl + '/blog/</link>\n' +
    // 频道自己的地址。没有 atom:link 时不少阅读器会把 feed 的 URL 猜错。
    '  <atom:link href="' + feedUrl + '" rel="self" type="application/rss+xml" />\n' +
    '  <description></description>\n' +
    '  <language>zh-CN</language>' +
    (posts.length
      ? '\n  <lastBuildDate>' + new Date(posts[0].instant).toUTCString() + '</lastBuildDate>'
      : '') +
    rssItems + '\n' +
    '</channel></rss>\n',
  );
}
