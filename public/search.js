import { formatCount, t } from './i18n.js';

(() => {
  const search = document.querySelector('.search');
  const items = Array.from(document.querySelectorAll('.post-card, .image-card, .game'));
  const count = document.querySelector('.result-count');
  if (!items.length) {
    const showEmpty = () => { count.textContent = formatCount(count.dataset.unit, 0); };
    document.addEventListener('localechange', showEmpty);
    showEmpty();
    return;
  }
  const input = search.querySelector('input');
  const clear = search.querySelector('button');
  const shortcut = search.querySelector('kbd');
  const categories = document.querySelector('.category-filter');
  const platforms = document.querySelectorAll('.arcade > section');
  let entries;

  function indexItems() {
    entries = items.map(item => {
      const platform = item.closest('section')?.querySelector('h2')?.textContent;
      const name = item.querySelector('.image-card-name') ?? item;
      const { category, search } = item.dataset;
      const text = [platform, name.textContent, category, search].join(' ').toLowerCase();
      return { item, category, text };
    });
    filter();
  }

  function filter() {
    const query = input.value.trim().toLowerCase();
    const selected = categories?.querySelector(':checked')?.value;
    let matches = 0;
    for (const { item, category, text } of entries) {
      item.hidden = (selected && category !== selected) || !text.includes(query);
      if (!item.hidden) matches++;
    }
    for (const platform of platforms) {
      platform.hidden = !platform.querySelector('.game:not([hidden])');
    }
    count.hidden = platforms.length > 0 && !query;
    count.textContent = matches ? formatCount(count.dataset.unit, matches) : t('无结果');
    clear.hidden = !input.value;
    shortcut.hidden = !clear.hidden;
  }

  if (categories) {
    categories.hidden = false;
    categories.addEventListener('change', filter);
  }
  clear.addEventListener('click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  input.addEventListener('input', filter);
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.target.closest('dialog, input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    input.focus();
  });
  search.hidden = false;
  document.addEventListener('localechange', indexItems);
  indexItems();
})();
