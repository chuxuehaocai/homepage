import { languages, preferredLanguage, t } from './i18n.js';

const storageKey = 'chuxue-language';
const root = document.documentElement;
const picker = document.querySelector('.language-picker');
const toggle = document.getElementById('language-toggle');
const menu = document.getElementById('languages');
const options = [...menu.querySelectorAll('button')];
const theme = document.getElementById('theme-toggle');

function readLanguage() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (Object.hasOwn(languages, saved)) return saved;
  } catch {
    // The language picker also works with browser storage disabled.
  }
  return preferredLanguage(navigator.languages || [navigator.language]);
}

// Keep the original strings so repeated switches don't translate a translation.
// Update only direct text and labels, preserving icons, links and live form values.
export function bindTranslations(selector, translate) {
  const bindings = [];
  for (const element of document.querySelectorAll(selector)) {
    const nodes = [...element.childNodes].filter(node => node.nodeType === Node.TEXT_NODE);
    for (const name of ['aria-label', 'placeholder', 'title', 'content']) {
      const attribute = element.getAttributeNode(name);
      if (attribute) nodes.push(attribute);
    }
    for (const node of nodes) {
      const original = node.nodeValue;
      const source = original.trim();
      if (source) bindings.push({ node, original, source });
    }
  }
  function render() {
    for (const { node, original, source } of bindings) {
      node.nodeValue = original.replace(source, () => translate(source));
    }
  }
  document.addEventListener('localechange', render);
  render();
}

function describeTheme() {
  const label = t(root.dataset.theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式');
  theme.setAttribute('aria-label', label);
  theme.title = label;
}

function describeLanguage() {
  const label = t('切换语言') + ' · ' + languages[root.lang];
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
  for (const option of options) option.setAttribute('aria-pressed', String(option.lang === root.lang));
  const title = document.querySelector('meta[property="og:title"][data-i18n]');
  if (title) document.title = title.content;
  describeTheme();
}

function apply(lang) {
  if (root.lang === lang) return;
  root.lang = lang;
  document.dispatchEvent(new Event('localechange'));
  describeLanguage();
}

function showMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) options.find(option => option.lang === root.lang).focus({ preventScroll: true });
}

toggle.addEventListener('click', () => showMenu(menu.hidden));
menu.addEventListener('click', event => {
  const option = event.target.closest('button');
  if (!option) return;
  apply(option.lang);
  try {
    localStorage.setItem(storageKey, option.lang);
  } catch {
    // Keep the selection for the current page.
  }
  showMenu(false);
  toggle.focus({ preventScroll: true });
});
picker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    showMenu(false);
    toggle.focus({ preventScroll: true });
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (menu.hidden) return showMenu(true);
  const index = options.indexOf(document.activeElement);
  const delta = event.key === 'ArrowDown' ? 1 : -1;
  let next = (index + delta + options.length) % options.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = options.length - 1;
  options[next].focus();
});
function dismiss(event) {
  if (!menu.hidden && !picker.contains(event.target)) showMenu(false);
}
document.addEventListener('pointerdown', dismiss);
document.addEventListener('focusin', dismiss);
document.addEventListener('themechange', describeTheme);
window.addEventListener('pageshow', event => {
  if (event.persisted) apply(readLanguage());
});

root.lang = readLanguage();
bindTranslations('[data-i18n=""]', t);
describeLanguage();
picker.hidden = false;
