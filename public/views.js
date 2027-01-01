(() => {
  const counters = document.querySelectorAll('.post-meta [data-views]');
  if (!counters.length) return;

  const article = document.querySelector('.post-header [data-views]');
  const format = new Intl.NumberFormat('zh-CN');

  async function loadViews() {
    try {
      const response = article
        ? await fetch('/api/views?slug=' + encodeURIComponent(article.dataset.views), {
            method: 'POST',
            keepalive: true,
          })
        : await fetch('/api/views');
      if (!response.ok) return;

      const counts = await response.json();
      for (const counter of counters) {
        const count = counts[counter.dataset.views];
        if (!Number.isSafeInteger(count) || count < 0) continue;
        counter.textContent = `阅读 ${format.format(count)} 次`;
        counter.hidden = false;
      }
    } catch {
      // 统计暂不可用时只显示发布时间。
    }
  }

  if (article && document.hidden) {
    document.addEventListener('visibilitychange', loadViews, { once: true });
  } else {
    loadViews();
  }

  if (!article) {
    window.addEventListener('pageshow', event => {
      if (event.persisted) loadViews();
    });
  }
})();
