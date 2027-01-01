import { t } from './i18n.js';

(() => {
  const status = document.querySelector('.copy-status');
  if (navigator.clipboard?.writeText) {
    const buttons = document.querySelectorAll('.copy-image');
    let feedback = '';
    function renderLabels() {
      for (const button of buttons) {
        const name = button.closest('figure').querySelector('.image-card-name').textContent;
        button.setAttribute('aria-label', t('复制 {name} 的链接', { name }));
        button.title = t('复制图片链接');
      }
      status.textContent = t(feedback);
    }
    document.addEventListener('localechange', renderLabels);
    renderLabels();
    for (const button of buttons) {
      const card = button.closest('figure');
      button.hidden = false;
      let timer;
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(card.querySelector('a').href);
          feedback = '已复制';
          button.classList.add('copied');
          clearTimeout(timer);
          timer = setTimeout(() => button.classList.remove('copied'), 1800);
        } catch {
          const path = card.querySelector('.image-card-path');
          path.closest('details').open = true;
          path.textContent = card.querySelector('a').href;
          window.getSelection().selectAllChildren(path);
          feedback = '请复制选中的链接';
        }
        status.textContent = t(feedback);
      });
    }
  }
  const load = image => {
    image.src = image.dataset.src;
    delete image.dataset.src;
  };
  const previews = document.querySelectorAll('.image-card-preview');
  if (!('IntersectionObserver' in window)) {
    previews.forEach(preview => load(preview.querySelector('img')));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      load(target.querySelector('img'));
    }
  }, { rootMargin: '120px' });
  previews.forEach(preview => observer.observe(preview));
})();
