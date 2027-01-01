import { escapeAttribute, escapeHtml } from '../lib/html.mjs';
import { siteUrl } from '../lib/site.mjs';
import { icon } from './identity.mjs';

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
    <meta name="theme-color" content="#090a0e" data-light="#ffffff" data-dark="#090a0e" />
    <meta name="description" content="${metaDescription}" />
    <meta property="og:title" content="${escapeAttribute(title)}" />
    <meta property="og:description" content="${metaDescription}" />
    <meta property="og:type" content="${publishedTime ? 'article' : 'website'}" />
    ${publishedTime ? `<meta property="article:published_time" content="${escapeAttribute(publishedTime)}" />` : ''}
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="icon" href="/avatar.png" type="image/png" />
    ${active === 'retro' ? '' : '<link rel="alternate" type="application/rss+xml" title="初雪的手记" href="/feed.xml" />'}
    <title>${escapeHtml(title)}</title>
    <script src="/theme.js"></script>
    <link rel="preload" href="/art/dm-sans.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/identity.css" />
    <link rel="stylesheet" href="/blog.css" />
    ${publishedTime ? '<script src="/giscus.js" defer></script>' : '<script src="/search.js" defer></script>'}
    ${active === 'blog' ? '<script src="/views.js" defer></script>' : ''}
    ${active === 'retro' ? '<link rel="stylesheet" href="/retro/retro.css" /><script type="module" src="/retro/launcher.js"></script>' : ''}
  </head>
  <body data-section="${escapeAttribute(active)}">
    <header class="site-header">
      <div class="header-inner">
        <a class="site-brand" href="/" aria-label="返回首页">
          <img src="/avatar.png" width="40" height="40" alt="" />
        </a>
        <nav class="site-nav" aria-label="主导航">
          ${navigationLink('/', '首页')}
          ${navigationLink('/blog/', '文章', active === 'blog' && (publishedTime ? 'location' : 'page'))}
          ${navigationLink('/images/', '图床', active === 'images' && 'page')}
          ${navigationLink('/retro/', '游戏', active === 'retro' && 'page')}
          <a href="https://status.naominet.dev/" target="_blank" rel="noopener noreferrer">状态${icon('external')}</a>
        </nav>
        <div class="header-actions">
          <a class="icon-button" href="https://github.com/chuxuehaocai" aria-label="GitHub" title="GitHub">${icon('github')}</a>
          <button class="icon-button theme-toggle" id="theme-toggle" type="button" aria-label="切换主题">
            ${icon('sun')}${icon('moon')}
          </button>
        </div>
      </div>
    </header>
    <div class="site-shell">
      ${content}
      <footer class="site-footer">
        ${active === 'retro'
          ? '<span>DMCA：<a href="mailto:chuxue@naominet.dev">chuxue@naominet.dev</a></span>'
          : `<a href="https://github.com/chuxuehaocai">@chuxuehaocai ${icon('external')}</a>`}
        ${active !== 'retro' && (active !== 'blog' || publishedTime) ? `<a href="/feed.xml">${icon('rss')} RSS</a>` : ''}
      </footer>
    </div>
  </body>
</html>`;
}
