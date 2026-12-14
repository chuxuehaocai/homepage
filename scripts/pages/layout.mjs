import { escapeAttribute, escapeHtml } from '../lib/html.mjs';
import { siteUrl } from '../lib/site.mjs';

function navigationLink(href, label, current) {
  return `<a href="${href}"${current ? ` aria-current="${current}"` : ''}>${label}</a>`;
}

export function pageTemplate({ title, description, content, active = 'blog', canonicalPath, publishedTime }) {
  const canonicalUrl = escapeAttribute(siteUrl + canonicalPath);
  const metaDescription = escapeAttribute(description.replaceAll('\n', ' '));
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark light" />
    <meta name="theme-color" content="#030205" data-light="#fafafa" data-dark="#030205" />
    <meta name="description" content="${metaDescription}" />
    <meta property="og:title" content="${escapeAttribute(title)}" />
    <meta property="og:description" content="${metaDescription}" />
    <meta property="og:type" content="${publishedTime ? 'article' : 'website'}" />
    ${publishedTime ? `<meta property="article:published_time" content="${escapeAttribute(publishedTime)}" />` : ''}
    <link rel="canonical" href="${canonicalUrl}" />
    ${active === 'retro' ? '' : '<link rel="alternate" type="application/rss+xml" title="初雪的手记" href="/feed.xml" />'}
    <title>${escapeHtml(title)}</title>
    <script src="/theme.js"></script>
    <link rel="stylesheet" href="/blog.css" />
    ${active === 'retro' ? '<link rel="stylesheet" href="/retro/retro.css" /><script type="module" src="/retro/launcher.js"></script>' : ''}
    ${publishedTime ? '<script src="/giscus.js" defer></script>' : ''}
  </head>
  <body data-section="${escapeAttribute(active)}">
    <header class="site-header">
      <div class="header-inner">
        <a class="site-brand" href="/"><img src="/avatar.png" width="32" height="32" alt="返回首页" /></a>
        <nav class="site-nav" aria-label="主导航">
          ${navigationLink('/', '首页')}
          ${navigationLink('/blog/', '文章', active === 'blog' && (publishedTime ? 'location' : 'page'))}
          ${navigationLink('/images/', '图床', active === 'images' && 'page')}
          ${navigationLink('/retro/', '游戏', active === 'retro' && 'page')}
          <a href="https://status.naominet.dev/" target="_blank" rel="noopener noreferrer">状态<span aria-hidden="true">↗</span></a>
        </nav>
        <button class="theme-toggle" id="theme-toggle" type="button" aria-label="切换主题"></button>
      </div>
    </header>
    <div class="site-shell">
      ${content}
      <footer class="site-footer">${active === 'retro'
        ? 'DMCA Takedown 邮件请发送到 <a href="mailto:chuxue@naominet.dev">chuxue@naominet.dev</a>。'
        : '<a href="/feed.xml">订阅 RSS</a>'}
        ${active === 'blog' && !publishedTime ? '<a href="https://github.com/chuxuehaocai" class="author-handle">@chuxuehaocai <span aria-hidden="true">↗</span></a>' : ''}
      </footer>
    </div>
  </body>
</html>`;
}
