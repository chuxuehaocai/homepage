import { formatCount } from './i18n.js';

(() => {
  const counters = document.querySelectorAll('.post-meta [data-views]');
  if (!counters.length) return;

  const article = document.querySelector('.post-header [data-views]');
  const dates = document.querySelectorAll('.post-meta time');
  let counts = {};

  function renderCounts() {
    for (const counter of counters) {
      const count = counts[counter.dataset.views];
      if (!Number.isSafeInteger(count) || count < 0) continue;
      counter.textContent = formatCount('views', count);
      counter.hidden = false;
    }
  }

  function renderMetadata() {
    const lang = document.documentElement.lang;
    for (const date of dates) {
      const options = { timeZone: date.dataset.timeZone, dateStyle: 'long' };
      if (!date.hasAttribute('data-date-only')) {
        options.timeStyle = 'short';
        options.hourCycle = 'h23';
      }
      date.textContent = new Date(date.dateTime).toLocaleString(lang, options);
    }
    renderCounts();
  }

  document.addEventListener('localechange', renderMetadata);
  renderMetadata();

  async function loadViews() {
    try {
      const response = article
        ? await fetch('/api/views?slug=' + encodeURIComponent(article.dataset.views), {
            method: 'POST',
            keepalive: true,
          })
        : await fetch('/api/views');
      if (!response.ok) return;

      counts = await response.json();
      renderCounts();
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
