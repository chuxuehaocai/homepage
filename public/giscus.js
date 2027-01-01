import { t } from './i18n.js';

(() => {
  const mount = document.querySelector("[data-giscus]");
  if (!mount) return;

  const origin = "https://giscus.app";
  const categoryId = mount.dataset.categoryId;

  if (!categoryId) {
    const hint = document.createElement('p');
    hint.className = 'comments-setup';
    const render = () => {
      hint.textContent = t('请安装 giscus App 并重新构建，或设置 GISCUS_CATEGORY_ID。');
    };
    mount.append(hint);
    document.addEventListener('localechange', render);
    render();
    return;
  }

  const script = document.createElement("script");
  script.src = origin + "/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";

  const attributes = {
    repo: mount.dataset.repo,
    repoId: mount.dataset.repoId,
    category: mount.dataset.category,
    categoryId,
    mapping: mount.dataset.mapping || "pathname",
    strict: mount.dataset.strict || "0",
    reactionsEnabled: mount.dataset.reactionsEnabled || "1",
    emitMetadata: "0",
    inputPosition: mount.dataset.inputPosition || "top",
    // iframe 继承博客的 color-scheme，主题中的 light-dark() 跟随站点切换。
    theme: new URL("/giscus.css", location.origin).href,
    loading: "lazy",
  };

  for (const [key, value] of Object.entries(attributes)) {
    if (value) script.dataset[key] = value;
  }

  function syncLanguage() {
    const lang = document.documentElement.lang || mount.dataset.lang;
    script.dataset.lang = mount.dataset.lang = lang;
    const frame = mount.querySelector('iframe.giscus-frame');
    if (!frame) return;
    frame.title = t('评论');
    frame.contentWindow.postMessage({ giscus: { setConfig: { lang } } }, origin);
  }

  document.addEventListener('localechange', syncLanguage);
  syncLanguage();
  script.addEventListener('load', () => {
    const frame = mount.querySelector('iframe.giscus-frame');
    if (!frame) return;
    frame.title = t('评论');
    // The language may change while the lazy iframe is still loading.
    const initial = script.dataset.lang;
    frame.addEventListener('load', () => {
      if (initial !== document.documentElement.lang) syncLanguage();
    }, { once: true });
  });
  const load = () => mount.appendChild(script);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, { rootMargin: '160px' });
    observer.observe(mount);
  } else load();
})();
